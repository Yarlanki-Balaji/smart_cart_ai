/**
 * Backend API base URL.
 *
 * If `NEXT_PUBLIC_API_BASE` is set, the app talks to the FastAPI backend for
 * AI suggestions. If it is left empty (the default), the app runs in
 * self-contained "local AI" mode using the rule-based engine in
 * `src/lib/suggestions.ts` — so it works on a fresh deploy with zero backend.
 */
const raw = (process.env.NEXT_PUBLIC_API_BASE ?? "").trim();

export const API_BASE = raw.replace(/\/+$/, "");

/** Whether a real backend is configured. */
export const HAS_BACKEND = API_BASE.length > 0;
