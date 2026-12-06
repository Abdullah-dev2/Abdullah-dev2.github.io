# abdullahhussien.me

Personal portfolio for Abdullah Hussien, statically prerendered with Vite + React 19 and deployed to GitHub Pages via GitHub Actions.

Live site: [abdullahhussien.me](https://abdullahhussien.me)

## What is inside

- **Hero (`src/components/stage/HeroStage.tsx`, `src/lib/latentField.ts`, `src/lib/fieldRenderer.ts`)**: the name is drawn by thousands of particles from the first frame, sampled from the real font at the DOM text's pixels. Scrolling flies the same particles into a five-layer network (Data, Embeddings, Models, Evaluation, Production) that opens layer by layer; clicks scatter the particles and form the next scene. Hand-written WebGL1, with a Canvas 2D renderer when WebGL is unavailable; without JavaScript the DOM name and an SVG network show.
- **Prerendered routes (`scripts/prerender.mjs`, `src/routes.ts`, `src/lib/seo.ts`)**: static HTML generated at build time for `/` and every `/work/<slug>/` case study, plus `404.html`, `robots.txt`, and `sitemap.xml`.
- **Case studies (`src/pages/CaseStudyPage.tsx`)**: source-tracked production case studies with CSS-only ownership diagrams.
- **Ask about me (`src/components/stage/AskSheet.tsx`, `src/lib/ask.ts`)**: TF-IDF retrieval over this site's own facts, in the browser, no LLM.
- **Automated quality gates (`tests/`, `e2e/`, `scripts/check-budgets.mjs`, `lighthouserc.json`)**: Vitest unit and prerender checks, Playwright across desktop/mobile/webgl-off/reduced-motion, `@axe-core/playwright` WCAG 2.2 AA sweeps on every route, gzipped bundle budgets, and Lighthouse CI.

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lucide React, self-hosted Fontsource fonts, Vitest, Playwright, axe-core, Lighthouse CI.

## Structure

```text
src/
├── components/       # TopBar, WorkCard, Term, stage/ (hero, network, Ask), case/, diagrams/
├── data/             # Source-tracked fact ledger (profile, caseStudies, about, layers, glossary, explore, answers)
├── lib/              # latentField particle engine, scenes, seo, tfidf, ask, hooks, motion, webgl
├── pages/            # HomePage, CaseStudyPage, NotFoundPage
└── sections/         # Work, About, Contact
scripts/              # prerender.mjs, check-budgets.mjs
tests/                # Vitest unit, data, TF-IDF, scaffold, and prerender suites
e2e/                  # Playwright home, fallback, and WCAG 2.2 AA a11y specs
public/               # Avatar, portrait.jpg, og.jpg, favicon.svg, robots.txt, CNAME, resume.pdf
```

## Development

```bash
npm install
npm run dev           # Start local Vite dev server
npm run typecheck     # TypeScript check
npm test              # Run Vitest suite
npm run build         # Typecheck, client + SSR build, prerender routes + sitemap + 404
npm run check:budgets # Verify gzipped JS/CSS bundle budgets
npm run test:e2e      # Run Playwright + axe-core across all 4 browser projects
npm run lhci          # Run Lighthouse CI assertions against dist/
```
