# HANDOFF — read this first (context for the next AI agent)

## Project
- **Name:** ReturnZero, built at Air Webathon '26 (Air University, Islamabad, 6 Dec 2026, 4-hour build).
- **Folder:** `C:\Users\Muhammad Hammad\Desktop\Webathon\returnzero`
- **What it is:** a SaaS for Pakistani cash-on-delivery (COD) online sellers. Every order is confirmed by the buyer **before** it ships, AI turns WhatsApp/Roman Urdu messages into orders, and a **shared risk network** scores each phone number by its refusal history across all sellers.
- **Status:** Complete, working end to end, deployed on **Vercel** (project `returnzero`) with a **Supabase** cloud DB. Next step is the **live demo to judges**.

## Stack
- Next.js 16 (App Router, Server Actions; middleware is `src/proxy.ts`), React 19, TypeScript, Tailwind v4.
- Supabase: Postgres + Auth (email/password, Google OAuth, forgot password). Schema is in `supabase/migrations/0001..0003`, demo data in `supabase/seed.sql`.
- AI: Google Gemini (`@google/genai`, model from `GEMINI_MODEL`, default `gemini-3.5-flash-lite`) with a structured JSON schema, a 12 s timeout and a regex fallback. All of this is in `src/lib/parse.ts`.
- Env vars are in `.env.local` (Supabase URL/keys, GEMINI_API_KEY, GEMINI_MODEL, EMAIL_VERIFICATION). Never commit or print them.
- Run locally: `npm run dev` gives http://localhost:3000.
- **Note:** `AGENTS.md` says this Next.js version has breaking changes. Read `node_modules/next/dist/docs/` before changing Next APIs.

## Key files
- `src/app/page.tsx`: landing page (problem, how it works, pricing).
- `src/app/app/(shell)/*`: seller app (overview dashboard, orders, new order, dispatch, connect, team, settings, admin).
- `src/app/c/[token]`: customer confirm page (no login, secret UUID token).
- `src/app/d/[token]`: rider delivery scan page (QR on the printed label).
- `src/app/api/hooks/[key]/route.ts`: webhook. Accepts Shopify, WooCommerce or generic JSON (needs phone + address).
- `src/app/demo-shop/[key]`: fake Shopify shop that sends a real Shopify-format webhook (for the demo).
- `src/app/actions/*.ts`: server actions (orders state machine `TRANSITIONS`, public token actions, polling `pollEvents` every 4 s).
- DB logic: RLS on all tables. Trigger `score_order` computes the risk score (base 15, +25 per refusal capped at 50, +10 per cancel capped at 20, −10 per delivery capped at 30, +10 first order, +20 invalid phone, +15 weak address, +12/+25 high value; ≥60 high, ≥35 medium). Other functions: `expire_stale_orders` (runs on dashboard load, not a cron yet), `ingest_order`, `respond_to_order`, `record_delivery`, `platform_stats`, `risky_numbers`.

## Test accounts (password `Demo@12345`)
hira@returnzero.demo (owner, Hira's Closet) · ali@returnzero.demo (staff) · zain@returnzero.demo (2nd store, Kicks Lahore) · admin@returnzero.demo (platform admin). More in `TEST_ACCOUNTS.md`.

## What was done in the last chat (with Claude)
1. Explained the whole project A to Z for the judges' demo. The full guide is in **`docs/DEMO-GUIDE.md`** (Roman Urdu): pitch, founder answers, brief requirements mapping, a 5–6 minute demo script, technical explanation, pricing, judge Q&A, backup plan.
2. Clarified two facts with the user:
   - **Webhooks:** not only Shopify. Any business with its own website can connect. Shopify and WooCommerce need zero code (paste the link). A custom website sends one JSON POST to `/api/hooks/<key>` (a curl example is on the Connect page). Sellers without a website paste WhatsApp messages instead. Wix and Daraz have no direct integration yet (roadmap).
   - **QR vs link:** the real customer **only gets the link, on WhatsApp** (the "Send on WhatsApp" button opens wa.me with a prefilled message containing `/c/<token>`). The confirm QR is only shown on the seller's screen, for the demo (a judge scans it) or for a buyer standing in the shop. The **label QR** is for the rider.

## Open item
- `docs/DEMO-GUIDE.md` still says in places that the buyer confirms "via link **or QR**". It should be updated: the buyer gets the link on WhatsApp, and the QR is for the demo or in-person use. Also add the webhook table (Shopify, WooCommerce, custom site, WhatsApp paste). The user had not yet confirmed this update.

## User preferences
- The user writes in Roman Urdu/Urdu. Reply in Roman Urdu, with English technical terms.
- The user is preparing to present to judges. Keep explanations clear, honest and demo-focused, and don't invent market statistics.
