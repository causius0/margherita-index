# Margherita Index — the Big Mac Index for real pizza

One identical product — a Margherita at an AVPN-certified pizzeria — priced across
37 world markets against Naples (€6.33, mean of Starita/Di Matteo/Sorbillo). Big Mac methodology (implied PPP +
over/under valuation vs market FX), Italian certification as the uniformity
guarantee instead of a chain.

**Live:** https://causio.xyz/pizza-index (also https://causio.si/pizza-index), served by the
personal website on Fly.io.
**Repo:** `https://github.com/causius0/margherita-index` (data archive + history).

> **Canonical source (since v0.4.0, 2026-12-14):** the published app lives vendored in the
> private personal-website repo at `personalwebsite/pizza-index/`, built in its Dockerfile with
> `npm run build:site` (Vite base `/pizza-index/`). Make app/data changes there first, then copy
> `pizza-index/` back to `app/` here so this archive stays in step.

## What's in the app (`app/`, TypeScript + Vite, no backend)

- 3D globe (globe.gl, lazy-loaded) color-coded vs Naples: gold base, cream→pomodoro
  for pricier, grey for no-data. Countries clickable; **city dots** mark every priced
  pizzeria — hover names it, click opens its market.
- Sortable market table (€/$ toggle, search, keyboard-operable) with certified vs
  priced counts per market.
- Per-market detail: observations with website + certification URL + menu source +
  confidence, FX line with source, full certified census.
- Wage section: mean (+ median where sourced: US, UK, France, Sweden, Finland) monthly pay with
  labeled gross/net basis, and hours-to-buy one Margherita on a 176-hour month.
- Method section, editorial broadsheet design, mobile-safe.

## Data rules (no fabrication)

- Only AVPN-directory venues enter averages — no exceptions. Missing prices stay
  `pending`, thin figures carry MED/LOW badges, never HIGH.
- `app/src/data/observations.ts` — pizzerias (with coordinates) + one observation
  each: website, certification URL, menu source URL, date, confidence.
- `data/avpn-members.json` — 886 AVPN members scraped from
  `pizzanapoletana.org/en/associati` (Sep 2026), bundled into the app.
- FX: ECB euro reference rates 2026-12-14. Non-ECB: RUB from the Central Bank of Russia
  (ECB suspended it), RSD from the National Bank of Serbia, ARS from BCRA, COP via BanRep TRM
  x ECB EURUSD; pegs and indicative crosses (KWD, CLP, AED, QAR) labeled as such.
- Menu prices observed Sep 2026; 7 HIGH-confidence menus re-checked unchanged 2026-12-14.
- Italy enters as three cities: Naples (base), Rome, Milan.

## Dev

```bash
cd app
npm install
npm run dev      # local dev server with HMR
npm run check    # tsc --noEmit
npm run build    # production bundle into app/dist/ (base /)
npm run build:site  # bundle for causio.xyz/pizza-index (base /pizza-index/)
node audit.mjs         # headless-Chrome component audit (needs local Chrome)
node verify-globe.mjs  # globe mount/paint check
```

## Deploy

Production is causio.xyz/pizza-index (personal website, Fly.io): see the canonical-source note above.
The Vercel project `pizza-index` is still git-connected and mirrors this repo at
https://pizza-index-lilac.vercel.app (push to `main` → redeploy) until the owner decides to keep or delete it.
Manual: `npx vercel --prod` from repo root (`vercel.json` builds `app/`, serves
`app/dist/`). Static fallback: upload `app/dist/` anywhere.
