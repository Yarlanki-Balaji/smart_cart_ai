import type { ProductRow } from "./supabase";

/**
 * Local product catalog — a 1:1 mirror of `data/seed.sql`.
 *
 * This makes the app fully functional as a self-contained demo with **no
 * backend**: when Supabase is not configured, product lookups fall back to
 * this catalog. When Supabase *is* configured, the live database is used and
 * this file is ignored.
 */
export const PRODUCTS: ProductRow[] = [
  { barcode: "1000000000001", name: "Lays Classic Chips", brand: "Lays", price: 100, price_benchmark: 72, category: "Snacks", aisle: 3, calories: 536, protein_g: 7, fat_g: 34, sugar_g: 2, tags: ["junk", "high-salt", "fried"], combo_pairs: ["Coca Cola 750ml"] },
  { barcode: "1000000000002", name: "Coca Cola 750ml", brand: "Coca Cola", price: 60, price_benchmark: 42, category: "Beverages", aisle: 7, calories: 270, protein_g: 0, fat_g: 0, sugar_g: 65, tags: ["high-sugar", "junk"], combo_pairs: ["Lays Classic Chips"] },
  { barcode: "1000000000003", name: "Britannia Bread", brand: "Britannia", price: 45, price_benchmark: 32, category: "Bakery", aisle: 4, calories: 246, protein_g: 8, fat_g: 3, sugar_g: 5, tags: ["carbs"], combo_pairs: ["Sundrop Peanut Butter", "Amul Butter"] },
  { barcode: "1000000000004", name: "Amul Full Cream Milk", brand: "Amul", price: 68, price_benchmark: 52, category: "Dairy", aisle: 2, calories: 150, protein_g: 8, fat_g: 8, sugar_g: 12, tags: ["dairy", "calcium"], combo_pairs: ["Yoga Bar Protein Oats", "Quaker Oats", "Tata Tea Gold"] },
  { barcode: "1000000000005", name: "Yoga Bar Protein Oats", brand: "Yoga Bar", price: 180, price_benchmark: 135, category: "Breakfast", aisle: 1, calories: 380, protein_g: 14, fat_g: 8, sugar_g: 8, tags: ["healthy", "protein", "high-fiber"], combo_pairs: ["Amul Full Cream Milk"] },
  { barcode: "1000000000006", name: "Munch Chocolate", brand: "Nestle", price: 20, price_benchmark: 14, category: "Snacks", aisle: 3, calories: 110, protein_g: 2, fat_g: 6, sugar_g: 10, tags: ["high-sugar", "junk"], combo_pairs: [] },
  { barcode: "1000000000007", name: "Maggi Noodles", brand: "Nestle", price: 14, price_benchmark: 10, category: "Instant", aisle: 5, calories: 348, protein_g: 9, fat_g: 14, sugar_g: 2, tags: ["junk", "high-sodium"], combo_pairs: [] },
  { barcode: "1000000000008", name: "Amul Butter", brand: "Amul", price: 56, price_benchmark: 40, category: "Dairy", aisle: 2, calories: 720, protein_g: 1, fat_g: 80, sugar_g: 1, tags: ["dairy", "high-fat"], combo_pairs: ["Britannia Bread"] },
  { barcode: "1000000000009", name: "Farm Fresh Eggs (6)", brand: "Farm Fresh", price: 48, price_benchmark: 36, category: "Dairy", aisle: 2, calories: 420, protein_g: 36, fat_g: 28, sugar_g: 2, tags: ["protein", "healthy"], combo_pairs: [] },
  { barcode: "1000000000010", name: "Epigamia Greek Yogurt", brand: "Epigamia", price: 90, price_benchmark: 65, category: "Dairy", aisle: 2, calories: 120, protein_g: 10, fat_g: 5, sugar_g: 6, tags: ["healthy", "protein"], combo_pairs: [] },
  { barcode: "1000000000011", name: "Quaker Oats", brand: "Quaker", price: 189, price_benchmark: 140, category: "Breakfast", aisle: 1, calories: 370, protein_g: 13, fat_g: 7, sugar_g: 1, tags: ["healthy", "fiber"], combo_pairs: ["Amul Full Cream Milk"] },
  { barcode: "1000000000012", name: "Kellogg's Muesli", brand: "Kellogg's", price: 295, price_benchmark: 210, category: "Breakfast", aisle: 1, calories: 420, protein_g: 10, fat_g: 8, sugar_g: 22, tags: ["healthy"], combo_pairs: ["Amul Full Cream Milk"] },
  { barcode: "1000000000013", name: "Sundrop Peanut Butter", brand: "Sundrop", price: 220, price_benchmark: 165, category: "Spreads", aisle: 4, calories: 600, protein_g: 25, fat_g: 50, sugar_g: 9, tags: ["protein"], combo_pairs: ["Britannia Bread"] },
  { barcode: "1000000000014", name: "Barilla Pasta", brand: "Barilla", price: 185, price_benchmark: 130, category: "Pantry", aisle: 5, calories: 350, protein_g: 12, fat_g: 2, sugar_g: 3, tags: ["carbs"], combo_pairs: ["Del Monte Pasta Sauce"] },
  { barcode: "1000000000015", name: "Del Monte Pasta Sauce", brand: "Del Monte", price: 120, price_benchmark: 85, category: "Pantry", aisle: 5, calories: 80, protein_g: 2, fat_g: 2, sugar_g: 12, tags: ["sauce"], combo_pairs: ["Barilla Pasta"] },
  { barcode: "1000000000016", name: "Britannia Marie Biscuits", brand: "Britannia", price: 35, price_benchmark: 25, category: "Snacks", aisle: 3, calories: 450, protein_g: 7, fat_g: 15, sugar_g: 18, tags: ["snack", "high-sugar"], combo_pairs: ["Amul Full Cream Milk"] },
  { barcode: "1000000000017", name: "Amul Cheese Slices", brand: "Amul", price: 135, price_benchmark: 98, category: "Dairy", aisle: 2, calories: 300, protein_g: 18, fat_g: 24, sugar_g: 2, tags: ["dairy", "protein"], combo_pairs: ["Britannia Bread"] },
  { barcode: "1000000000018", name: "India Gate Basmati Rice", brand: "India Gate", price: 185, price_benchmark: 135, category: "Staples", aisle: 6, calories: 350, protein_g: 7, fat_g: 1, sugar_g: 0, tags: ["staple"], combo_pairs: [] },
  { barcode: "1000000000019", name: "Tata Tea Gold", brand: "Tata", price: 285, price_benchmark: 200, category: "Beverages", aisle: 7, calories: 0, protein_g: 0, fat_g: 0, sugar_g: 0, tags: ["beverage"], combo_pairs: ["Amul Full Cream Milk"] },
  { barcode: "1000000000020", name: "Nescafe Classic Coffee", brand: "Nescafe", price: 420, price_benchmark: 300, category: "Beverages", aisle: 7, calories: 0, protein_g: 0, fat_g: 0, sugar_g: 0, tags: ["beverage"], combo_pairs: ["Amul Full Cream Milk"] },
  { barcode: "1000000000021", name: "Cadbury Dairy Milk", brand: "Cadbury", price: 80, price_benchmark: 55, category: "Snacks", aisle: 3, calories: 530, protein_g: 7, fat_g: 30, sugar_g: 48, tags: ["high-sugar", "junk"], combo_pairs: [] },
  { barcode: "1000000000022", name: "Apple (per kg)", brand: "Fresh", price: 220, price_benchmark: 160, category: "Produce", aisle: 8, calories: 52, protein_g: 0, fat_g: 0, sugar_g: 10, tags: ["healthy", "fruit"], combo_pairs: [] },
  { barcode: "1000000000023", name: "Banana (per dozen)", brand: "Fresh", price: 60, price_benchmark: 45, category: "Produce", aisle: 8, calories: 1050, protein_g: 13, fat_g: 3, sugar_g: 140, tags: ["healthy", "fruit"], combo_pairs: [] },
  { barcode: "1000000000024", name: "Fortune Sunflower Oil 1L", brand: "Fortune", price: 185, price_benchmark: 130, category: "Cooking", aisle: 6, calories: 8840, protein_g: 0, fat_g: 1000, sugar_g: 0, tags: ["cooking"], combo_pairs: [] },
  { barcode: "1000000000025", name: "Tata Sampann Moong Dal", brand: "Tata Sampann", price: 142, price_benchmark: 100, category: "Staples", aisle: 6, calories: 347, protein_g: 24, fat_g: 1, sugar_g: 2, tags: ["protein", "healthy"], combo_pairs: [] },
];

const BY_BARCODE = new Map(PRODUCTS.map((p) => [p.barcode, p]));

/** Look up a product by exact barcode from the local catalog. */
export function localGetProduct(barcode: string): ProductRow | null {
  return BY_BARCODE.get(barcode.trim()) ?? null;
}

/**
 * Fuzzy name lookup over the local catalog: exact (case-insensitive) match
 * first, then a "starts-with / contains first word" fallback — mirrors the
 * Supabase `ilike` behaviour in `findProductByNameLike`.
 */
export function localFindByNameLike(fragment: string): ProductRow | null {
  const full = fragment.trim().toLowerCase();
  if (!full) return null;
  const exact = PRODUCTS.find((p) => p.name.toLowerCase() === full);
  if (exact) return exact;
  const first = full.split(/\s+/)[0] ?? full;
  return PRODUCTS.find((p) => p.name.toLowerCase().includes(first)) ?? null;
}
