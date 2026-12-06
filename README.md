# abdullahhussien.me

Personal portfolio for Abdullah Hussien, deployed to GitHub Pages via GitHub Actions.

Live site: [abdullahhussien.me](https://abdullahhussien.me)

## What is inside

- **One particle field, seven scenes** (`src/lib/latentField.ts`, `src/lib/scenes.ts`, `src/components/LatentSpace.tsx`): a raw WebGL particle field that assembles into a five-layer network (Data, Embeddings, Models, Evaluation, Production). Scrolling morphs the same particles into one scene per layer: bilingual product words, meaning clusters where English and Arabic land together, a SeaZera fish with its detection box and lesion mask, evaluation bars drawn to scale, and a live request flow. The last chapter brings it back to the network. Falls back to text without WebGL and shows still frames under reduced motion.
- **Chapters** (`src/sections/Journey.tsx`): one short chapter per layer, each with one claim and its numbers. The scroll position of each chapter drives the scene (`src/lib/stage.ts`).
- **The 60-second version** (`src/sections/Summary.tsx`): everything a recruiter needs on one screen: role, availability, résumé, headline metrics, experience, projects, skills and credentials. The top bar links straight to it.
- **Automated tests** (`tests/`): Vitest + Testing Library coverage for page structure, chapter order, copy-to-clipboard, WebGL fallback, link safety, scroll staging, scene geometry and data integrity.

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lenis, Lucide React, Vitest. No 3D or animation framework: the particle field is hand-written WebGL.

## Structure

```text
src/
├── components/       # LatentSpace, TopBar, CountUp
├── data/             # Typed portfolio content (portfolio.ts)
├── lib/              # latentField engine, scenes, stage, hooks, motion & WebGL helpers
└── sections/         # Hero, Journey, Summary, Contact
tests/                # Vitest unit & integration suites
public/               # Avatar, portrait, OG image, favicon, resume.pdf
```

## Development

```bash
npm install
npm run dev        # Start local Vite dev server
npm run build      # Run tsc --noEmit and build production bundle
npm run typecheck  # Type-check only
npm test           # Run Vitest suite once
npm run test:watch # Run Vitest in watch mode
```
