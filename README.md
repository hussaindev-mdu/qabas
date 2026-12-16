# Qabas Studio (قبس): bilingual website

React + Vite + TypeScript + Tailwind v4 + GSAP ScrollTrigger. Every route (`/ar`, `/en` and 7 inner pages each) is pre-rendered to static HTML.

## Run

```bash
npm install
npm run dev          # dev server (not pre-rendered), http://localhost:5173 → redirects to /ar
npm run build        # hero frames → fonts/favicons → typecheck → client + SSR build → pre-render + OG images
npm run preview      # production-like server for dist/client on :4173 (gzip, long cache for frames, 404.html)
```

Deploy `dist/client` to any static host. `public/_headers` (Netlify / Cloudflare Pages) and `vercel.json` set long cache headers for `/hero`, `/fonts`, `/assets`.

## The one file to edit: `src/config/brand.ts`

Names, taglines, phone, WhatsApp, email, domain, social links, CR/VAT numbers, address and package prices live there and nowhere else. Empty values are hidden on the live page.

- `domain` empty → site is `noindex`, no canonical/hreflang/sitemap, `robots.txt` disallows all.
  Set it (e.g. `qabas.studio`) and rebuild to switch SEO on. For a test build: `VITE_SITE_DOMAIN=qabas.example npm run build`.
- `whatsapp` empty → every WhatsApp button goes to the contact section; the form shows a "not connected yet" notice.
- `packages.*.price` null → "Request a quote"; a number → "from N SAR".
- `address.street` filled → LocalBusiness JSON-LD is added.
- `LEGAL_REVIEWED` in `src/pages/Legal.tsx`: set to `true` after a lawyer reviews the Privacy/Terms drafts (removes the "draft" note).

## Hero frames

`scripts/prepare-hero.mjs` reads the two source folders in the project root (never modified), checks numbering, reverses them to run dark → light, patches the corner mark, writes optimised copies to `public/hero/{desktop,mobile}/frame_0001.jpg…` and `public/hero/manifest.json` (count, size, edge colours, brightness, torch box). The count is never hard-coded.

## Tests (`tests/`, need `npm run preview` running)

`overflow-all.mjs` (5 widths × 18 pages), `hero-overlap.mjs`, `contrast.mjs` (pixel-sampled AA check through the hero), `behaviour.mjs` (menu, language switch, form, WhatsApp, reduced motion, slow network, rotation, fast scroll), `hero-shots.mjs` / `pages-shots.mjs` (screenshots into `shots/`).

## Deploy to GitHub Pages

1. Push the repo to GitHub (branch `main`). The optimised frames in `public/hero` are committed; the two `Torch_*` source folders are git-ignored (CI does not need them).
2. Repo → **Settings → Pages → Source: GitHub Actions**.
3. Push. `.github/workflows/deploy.yml` builds and publishes `dist/client`.

The workflow sets the sub-path automatically (`https://USER.github.io/REPO/`). Optional repo variables (Settings → Secrets and variables → Actions → Variables):

| Variable | When | Value |
|---|---|---|
| `SITE_BASE` | custom domain, or a `USER.github.io` repo | `/` |
| `SITE_DOMAIN` | when you want Google to index the site | e.g. `USER.github.io` or your own domain (no `https://`) |

Without `SITE_DOMAIN` the site stays `noindex`. With a custom domain, also set the same domain in `src/config/brand.ts` and add a `CNAME` file to `public/`.
Local sub-path test: `VITE_BASE=/qabas/ npm run build && VITE_BASE=/qabas/ npm run preview`, then open `http://localhost:4173/qabas/`.
