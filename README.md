# SmartCart AI

Mobile-first AI grocery assistant: scan **barcodes or QR codes**, get real-time insights (health warnings, cheaper/healthier swaps, combo deals, reminders), track your budget live, then check out with a QR code — no queue.

## Stack

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, lucide-react
- **Scanning:** [ZXing](https://github.com/zxing-js/library) (`@zxing/browser`) — bundled, decodes both 1D barcodes (EAN/UPC/Code128) and 2D QR codes from the camera
- **QR generation:** `qrcode` (bundled, rendered to canvas)
- **Backend (optional):** Python FastAPI on Render (`backend/main.py`)
- **Database (optional):** Supabase (Postgres + Realtime)
- **AI (optional):** Google Gemini (`google-genai`, default `gemini-2.0-flash`) or Groq — **API key only on the server**

## Zero-config quick start

The app ships with a **built-in offline/demo mode**, so it runs end-to-end with **no backend and no database**:

```bash
npm install
npm run dev      # http://localhost:3000
```

With no environment variables set:
- Products come from the bundled catalog (`src/lib/products.ts`, a mirror of `data/seed.sql`).
- AI insights come from the built-in rule-based engine (`src/lib/suggestions.ts`).
- Scanning, budget tracking, QR checkout, and post-trip insights all work.

This is also the default for a fresh **Vercel** deploy — push the repo and it just works. Add the env vars below to upgrade to a real Supabase database and/or live LLM insights.

## Full setup (real Supabase + AI)

1. **Install frontend deps:** `npm install`
2. **Supabase:** in the SQL Editor, run `data/seed.sql` (creates tables, seeds 25 products, enables Realtime).
3. **Frontend env:** copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_API_BASE` — your backend URL (e.g. `http://127.0.0.1:8010` locally, or your Render URL). Leave blank to keep using the local AI engine.
4. **Backend deps ([uv](https://docs.astral.sh/uv/)):** from `backend/`, run `uv sync --extra dev` (runtime-only: `uv sync`). Uses `uv.lock` + `.python-version` (Python 3.13).
5. **Backend env:** copy `backend/.env.example` to `backend/.env` and add `GEMINI_API_KEY` (or set `AI_PROVIDER=groq` + `GROQ_API_KEY`), plus `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` (service role — server only).
6. **Run both together:** from the project root, `npm run dev:all` starts the FastAPI backend on **:8010** and Next.js on **:3000**. (Or run them separately: `uv run uvicorn main:app --reload --port 8010` in `backend/`, and `npm run dev` at the root.)
7. **Point the app at the backend:** set `NEXT_PUBLIC_API_BASE=http://127.0.0.1:8010` in `.env.local`.

## Deploy

- **Frontend → Vercel:** deploy the repo root. `vercel.json` is preconfigured (`next build` → `.next`). Set the `NEXT_PUBLIC_*` env vars in the dashboard (all optional).
- **Backend → Render:** use `backend/render.yaml` with **Root Directory = `backend`**. Set `GEMINI_API_KEY` / `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`. Then update `NEXT_PUBLIC_API_BASE` in Vercel to the Render URL.

## Security

- Never commit a real `GEMINI_API_KEY`/`GROQ_API_KEY` or the Supabase **service** key.
- If a key was shared in chat or committed, **rotate it** in Google AI Studio / Groq and Supabase immediately.

## Demo barcodes

Tap a demo chip on the scanner, type the code into manual entry, or scan a printed barcode/QR encoding one of these values:

| Barcode       | Product               |
| ------------- | --------------------- |
| 1000000000001 | Lays Classic Chips    |
| 1000000000002 | Coca Cola 750ml       |
| 1000000000003 | Britannia Bread       |
| 1000000000004 | Amul Full Cream Milk  |
| 1000000000005 | Yoga Bar Protein Oats |

(`data/seed.sql` seeds 25 products in total.)

## Backend tests

From the `backend` folder (uses mocks; no real Gemini or Supabase calls):

```bash
cd backend
uv sync --extra dev
uv run pytest tests/ -v
```

## Scripts

- `npm run dev` — Next.js dev server (frontend only)
- `npm run dev:all` — frontend + FastAPI backend together (`node dev.js`)
- `npm run build` — production build
- `npm run start` — production server
- `npm run lint` — ESLint

## Payments

Checkout uses a **mock** sandbox flow (`USE_REAL_PAYMENT = false` in `src/app/checkout/page.tsx`). Replace with Razorpay when you are ready for real charges.
