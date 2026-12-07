# abdullahhussien.me

Personal portfolio for Abdullah Hussien, statically prerendered with Vite + React 19 and deployed to GitHub Pages via GitHub Actions.

Live site: [abdullahhussien.me](https://abdullahhussien.me)

## What is inside

- **Hero (`src/components/stage/HeroStage.tsx`, `src/lib/latentField.ts`, `src/lib/networkScene.ts`, `src/lib/fieldRenderer.ts`)**: the name is drawn by thousands of particles from the first frame, sampled from the real `Bricolage Grotesque` font at the DOM text's pixels. Scrolling morphs the same particles into a 6-layer network (Data, Embeddings, Models, Agents & RAG, Evaluation, Production). Hand-written WebGL1 with a Canvas 2D renderer when WebGL is unavailable, and an SVG fallback without JavaScript.
- **Natural Split-Stage Work (`src/sections/Work.tsx`, `src/lib/scenes.ts`)**: scannable, untruncated project cards paired with a sticky 3D particle arena featuring 8 bespoke volumetric sculptures (`GoCare Recommender`, `LLM Council`, `NEO Arabic Eval`, `GoCare AI Agents`, `SeaZera`, `Adwat AI Platform`, `AniBot`, `Hand Gesture YOLOv5`).
- **Case Studies & Interactive Micro-Proofs (`src/pages/CaseStudyPage.tsx`, `src/components/case/`)**: source-tracked production case studies, slide-over spec drawer with clean URL history, CSS-only ownership diagrams, and inline interactive proofs (`GoCareSearchLab` bilingual TF-IDF vs. concept demo; `CouncilCostLab` benchmark & PDF cost calculator).
- **Ask about me (`src/components/stage/AskSheet.tsx`, `src/lib/ask.ts`)**: multi-field TF-IDF retrieval over this site's own facts in English and Arabic, right in the browser, with zero LLM calls.
- **Prerendered routes (`scripts/prerender.mjs`, `src/routes.ts`, `src/lib/seo.ts`)**: static HTML generated at build time for `/` and every `/work/<slug>/` case study, plus `404.html`, `robots.txt`, and `sitemap.xml`.
- **Automated quality gates (`tests/`, `e2e/`, `scripts/check-budgets.mjs`, `lighthouserc.json`)**: Vitest unit, data, TF-IDF, and prerender checks, Playwright across desktop/mobile/webgl-off/reduced-motion, `@axe-core/playwright` WCAG 2.2 AA sweeps on every route, gzipped bundle budgets, and Lighthouse CI.

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lucide React, self-hosted Fontsource fonts, Vitest, Playwright, axe-core, Lighthouse CI.

## Structure

```text
src/
├── components/       # TopBar, Term, TextWithTerms, CopyStatus, stage/ (HeroStage, FieldCanvas, AskSheet), case/, diagrams/
├── data/             # Source-tracked fact ledger (profile, caseStudies, about, layers, glossary, labsCatalog, answers)
├── lib/              # latentField engine, networkScene, scenes, fieldRenderer, seo, tfidf, ask, hooks, motion, webgl
├── pages/            # HomePage, CaseStudyPage, NotFoundPage
└── sections/         # Work, About, Contact
scripts/              # prerender.mjs, check-budgets.mjs
tests/                # Vitest unit, data, TF-IDF, scaffold, and prerender suites
e2e/                  # Playwright home, fallback, and WCAG 2.2 AA a11y specs
public/               # Portrait, avatar, og.jpg, favicon.svg, robots.txt, CNAME, resume.pdf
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
