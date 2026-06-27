import type { ProductRow, AISuggestionRow } from "./supabase";
import { PRODUCTS } from "./products";

/**
 * Local, rule-based "AI" suggestion engine.
 *
 * Produces the exact same `AISuggestionRow` shape the FastAPI `/api/scan`
 * endpoint returns, so the scanner can use it as a drop-in fallback whenever a
 * real backend / LLM is not configured. The rules mirror the prompt the
 * backend sends to Gemini/Groq (see `backend/main.py:build_scan_prompt`):
 *   warning · swap · combo_offer · deal_alert · reminder
 */

export interface ScanContext {
  budget: number;
  diet: string;
  cartTotal: number;
}

interface SwapSuggestion {
  name: string;
  price: number;
  reason: string;
  aisle: number;
}

/**
 * Curated, healthier/cheaper swaps for the items where a swap genuinely adds
 * value. Real Indian grocery brands. Keyed by barcode. Items not listed (fresh
 * produce, dal, eggs, etc.) intentionally have no swap — they're already good
 * picks.
 */
const CURATED_SWAPS: Record<string, SwapSuggestion> = {
  // Lays (junk, fried) -> baked multigrain
  "1000000000001": { name: "Too Yumm Multigrain Chips", price: 85, reason: "Baked not fried — ~40% less fat for a similar crunch.", aisle: 3 },
  // Coca Cola (high sugar) -> zero sugar
  "1000000000002": { name: "Coca Cola Zero 750ml", price: 60, reason: "Same taste, zero sugar — better for a weight-loss goal.", aisle: 7 },
  // Munch (sugary) -> dark chocolate
  "1000000000006": { name: "Amul Dark Chocolate 55%", price: 45, reason: "Less sugar, more cocoa — a cleaner sweet fix.", aisle: 3 },
  // Maggi (junk, high sodium) -> atta noodles
  "1000000000007": { name: "Maggi Atta Noodles", price: 16, reason: "Whole-wheat base with more fibre and less refined flour.", aisle: 5 },
  // Amul Butter (high fat) -> lighter spread
  "1000000000008": { name: "Amul Lite Butter", price: 52, reason: "Roughly 30% less fat with the same Amul taste.", aisle: 2 },
  // Marie biscuits (high sugar) -> digestive
  "1000000000016": { name: "Britannia NutriChoice Digestive", price: 40, reason: "Higher fibre and lower sugar than Marie.", aisle: 3 },
  // Muesli (a bit sugary) -> plain oats
  "1000000000012": { name: "Quaker Oats", price: 189, reason: "Half the sugar of flavoured muesli, more fibre.", aisle: 1 },
  // Nescafe (expensive) -> cheaper instant
  "1000000000020": { name: "Bru Instant Coffee", price: 300, reason: "Comparable instant coffee at a noticeably lower price.", aisle: 7 },
  // Cadbury Dairy Milk (high sugar) -> dark
  "1000000000021": { name: "Amul Dark Chocolate 55%", price: 45, reason: "Far less sugar and cheaper than Dairy Milk.", aisle: 3 },
};

function isJunk(tags: string[]): boolean {
  return tags.includes("junk") || tags.includes("high-sugar");
}

function buildWarning(p: ProductRow, diet: string): string | null {
  const tags = p.tags ?? [];
  if (diet === "weight-loss") {
    if (tags.includes("high-sugar") && (p.sugar_g ?? 0) > 0) {
      return `High sugar: ${p.sugar_g}g — exceeds your weight-loss goal.`;
    }
    if (tags.includes("junk") || tags.includes("fried")) {
      return `${p.name} is a junk/fried item — go easy on your weight-loss plan.`;
    }
    if (tags.includes("high-fat") && (p.fat_g ?? 0) >= 40) {
      return `High fat: ${p.fat_g}g — heavy for a weight-loss goal.`;
    }
  }
  if (diet === "high-protein" && isJunk(tags) && (p.protein_g ?? 0) < 5) {
    return `Low protein (${p.protein_g ?? 0}g) for a high-protein goal — consider a swap.`;
  }
  return null;
}

function buildSwap(p: ProductRow): SwapSuggestion | null {
  const curated = CURATED_SWAPS[p.barcode];
  if (curated) {
    // Only push the curated swap if it actually helps this shopper:
    // junk/sugary items always help; otherwise only when it saves money.
    if (isJunk(p.tags ?? []) || curated.price < p.price) return curated;
  }
  // Generic fallback: clearly overpriced vs the store-brand benchmark.
  const benchmark = p.price_benchmark ?? 0;
  if (benchmark > 0 && p.price > benchmark * 1.15) {
    return {
      name: `Store-brand ${p.category ?? "alternative"}`,
      price: Math.round(benchmark),
      reason: `Same shelf, about ₹${Math.round(p.price - benchmark)} cheaper than ${p.brand ?? "the branded option"}.`,
      aisle: p.aisle ?? 0,
    };
  }
  return null;
}

function buildComboOffer(p: ProductRow): string | null {
  const pair = (p.combo_pairs ?? [])[0];
  if (!pair) return null;
  return `Add ${pair} for 10% off both.`;
}

function buildDealAlert(p: ProductRow): string | null {
  const benchmark = p.price_benchmark ?? 0;
  if (benchmark <= 0) return null;
  const pct = Math.round((p.price / benchmark - 1) * 100);
  if (pct < 15) return null;
  const save = Math.round(p.price - benchmark);
  return `Paying ${pct}% more than the store brand. Save ₹${save} with a store-brand pick.`;
}

/**
 * Generate a suggestion row for a scanned product entirely client-side.
 * `inCartNames` lets us add a "don't forget" reminder for combo pairs that the
 * shopper hasn't added yet.
 */
export function generateLocalSuggestion(
  p: ProductRow,
  cartItemId: string,
  ctx: ScanContext,
  inCartNames: Set<string> = new Set()
): AISuggestionRow {
  const swap = buildSwap(p);
  const pairs = p.combo_pairs ?? [];
  const missingPair = pairs.find((name) => !inCartNames.has(name)) ?? null;

  let reminder: string | null = null;
  if (missingPair) {
    const known = PRODUCTS.find((x) => x.name === missingPair);
    reminder = `Don't forget ${missingPair}${known ? ` (₹${known.price})` : ""} — pairs well with ${p.name}.`;
  }

  return {
    id: crypto.randomUUID(),
    cart_item_id: cartItemId,
    warning: buildWarning(p, ctx.diet),
    swap_name: swap?.name ?? null,
    swap_price: swap?.price ?? null,
    swap_reason: swap?.reason ?? null,
    swap_aisle: swap?.aisle ?? null,
    combo_offer: buildComboOffer(p),
    deal_alert: buildDealAlert(p),
    reminder,
  };
}
