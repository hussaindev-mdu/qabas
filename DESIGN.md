# Qabas Studio — DESIGN.md

Reference studied: the *quiet editorial* language in `awesome-design-md/anthropic` (hairlines, generous space, near-black bands, one accent). We borrow the discipline, not the look: no serif, no collage art, no beige.

## Idea
"A light that gets your business seen." The page begins in the dark, the torch opens, light fills the site. **One signature moment (the hero). Everything else is quiet.**

## Colour (tokens in `src/styles/index.css`)
| token | value | use |
|---|---|---|
| ink / night | #0E1F1B | dark ground, dark text |
| paper | #F3F5F2 (tuned at build to the last hero frame's sampled edge colour for a seamless join) | light ground |
| ember | #F2622E | light, main CTA fill only. **Dark text on ember** (white fails AA) |
| bronze | #6B4A38 | secondary on light, thin accents |
| sage | #8FA39B | muted text on dark, lines on dark |
Derived: `ink-70` (muted text on light, AA), `line` (hairline), `line-dark`.
Ember is never body text on paper (3:1 only); on dark it is fine as large text/graphics.

## Type
- Headings: **Alexandria** (600). Body: **IBM Plex Sans Arabic** (400/600). Both self-hosted (woff2, Arabic + Latin subsets, `font-display: swap`).
- Large, confident: display `clamp(2.6rem, 6.4vw, 6rem)`, line-height 1.05 (Latin) / 1.25 (Arabic). Body 17–18px, line-height 1.7.
- **No letter-spacing on Arabic.** Latin small caps labels may track +0.08em.

## Layout
12-col grid, 1280 max, 24/40px gutters, CSS logical properties only (`ms-`, `ps-`, `start-`…), `dir` on `<html>`. Thin 1px lines. Every section has a different composition (see plan).

## Saudi character (two places only)
The torch's **stepped crown** + **triangular facets**: (1) section divider before the closing CTA, (2) footer crest. Plus the faceted flame in the wordmark/favicon.

## Motion
GSAP ScrollTrigger: hero sequence, process line. Everything else: 150–200ms hover/press steps. No parallax, no scroll-jacking. `prefers-reduced-motion`: static.

## Avoid
Purple gradients, glass cards, gold-on-black, camel/palm/skyline clip art, emoji icons, rows of identical rounded cards, invented statistics.

## Build plan
1. Hero frame prep → manifest (done: reversed to dark→light, patched corner mark, optimised).
2. Tokens + layout shell + wordmark/favicon.
3. Hero (canvas, ScrollTrigger, fallbacks).
4. Home sections ×2 languages.
5. Services / Work / Packages / About / Contact / Privacy / Terms / 404.
6. Static pre-render, SEO files, OG images.
7. Playwright screenshots + behaviour tests; Impeccable detector; SEO audit; fixes.
