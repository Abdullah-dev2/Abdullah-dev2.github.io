# abdullahhussien.me

Personal portfolio for Abdullah Hussien, deployed to GitHub Pages via GitHub Actions.

Live site: [abdullahhussien.me](https://abdullahhussien.me)

## What is inside

- **Pipeline network hero** (`src/lib/latentField.ts`, `src/components/LatentSpace.tsx`): a raw WebGL particle field that assembles from noise into a five-layer network (Data, Embeddings, Models, Evaluation, Production). Pulses flow through it, the pointer disturbs it, hovering a layer explains it, and scrolling dissolves it. Falls back quietly without WebGL and renders static under reduced motion.
- **SeaZera lens** (`src/components/SeazeraLens.tsx`): drag-to-compare view of a raw frame against its disease-segmentation mask, with a keyboard-accessible range input.
- **Recruiter-first sections** (`src/sections/`): Hero with availability, résumé and headline metrics; Experience with measured impact next to each project; Projects; Skills & credentials; Contact.
- **Automated tests** (`tests/`): Vitest + Testing Library coverage for page structure, copy-to-clipboard, WebGL fallback, link safety and data integrity.

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lenis, Lucide React, Vitest. No 3D or animation framework: the hero is hand-written WebGL.

## Structure

```text
src/
├── components/       # LatentSpace, SeazeraLens, TopBar, CountUp
├── data/             # Typed portfolio content (portfolio.ts)
├── lib/              # latentField engine, hooks, motion & WebGL helpers
└── sections/         # Hero, Experience, Projects, Credentials, Contact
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
