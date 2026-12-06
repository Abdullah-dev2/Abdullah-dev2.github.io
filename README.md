# abdullahhussien.me

Personal portfolio for Abdullah Hussien, statically prerendered with Vite + React 19 and deployed to GitHub Pages via GitHub Actions.

Live site: [abdullahhussien.me](https://abdullahhussien.me)

## What is inside

- **Hero pipeline (`src/components/PipelineHero.tsx`, `src/lib/latentField.ts`, `src/components/PipelineSvg.tsx`)**: a five-stage interactive pipeline (Data, Embeddings, Models, Evaluation, Production). Desktop (`>= 1024px`) lazy-loads a hand-written low-power WebGL1 particle network with cached rect, visibility pause, and a 90-frame governor; phones, tablets, and WebGL-disabled browsers render an accessible SVG pipeline.
- **Prerendered routes (`scripts/prerender.mjs`, `src/routes.ts`, `src/lib/seo.ts`)**: static HTML generated at build time for `/` and every `/work/<slug>/` case study, plus `404.html`, `robots.txt`, and `sitemap.xml`.
- **Case studies & Proof Labs (`src/pages/CaseStudyPage.tsx`, `src/sections/ProofLabs.tsx`)**: source-tracked production case studies with CSS-only ownership diagrams and three lazy-loaded interactive walkthroughs (in-browser bilingual TF-IDF search, LLM Council cost trade-offs, and SeaZera three-stage vision stepper).
- **Automated quality gates (`tests/`, `e2e/`, `scripts/check-budgets.mjs`, `lighthouserc.json`)**: Vitest unit and prerender checks, Playwright across desktop/mobile/webgl-off/reduced-motion, `@axe-core/playwright` WCAG 2.2 AA sweeps on every route, gzipped bundle budgets, and Lighthouse CI.

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lucide React, self-hosted Fontsource fonts, Vitest, Playwright, axe-core, Lighthouse CI.

## Structure

```text
src/
├── components/       # TopBar, PipelineHero, PipelineSvg, WorkCard, Term, case/, diagrams/, labs/
├── data/             # Source-tracked fact ledger (profile, caseStudies, about, layers, glossary, labs/)
├── lib/              # latentField WebGL engine, scenes, seo, tfidf, hooks, motion, webgl
├── pages/            # HomePage, CaseStudyPage, NotFoundPage
└── sections/         # Hero, ImpactStrip, Work, ProofLabs, About, Contact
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
