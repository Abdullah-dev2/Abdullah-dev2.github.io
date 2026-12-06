# abdullahhussien.me

Personal portfolio for Abdullah Hussien, deployed to GitHub Pages via GitHub Actions.

Live site: [abdullahhussien.me](https://abdullahhussien.me)

## What is inside

- **Fluid Ink WebGL canvas** (`src/components/canvas/FluidInkCanvas.tsx`) with automatic fallback when WebGL is unavailable (`src/lib/webgl.ts`).
- **Interactive project demos** (`src/components/simulators/`) for SeaZera (`SeazeraSplitLens`) and the 10-gesture workstation controller (`GestureControlDemo`).
- **Navigation and chrome** (`src/components/chrome/`): keyboard command palette, slide-over project drawer with focus management, and toast notifications.
- **Automated tests** (`tests/`): Vitest + Testing Library coverage across data integrity, navigation, interactive demos, and app integration.

## Stack

React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, GSAP, Lenis, Lucide React, Vitest.

## Structure

```text
src/
├── components/
│   ├── canvas/       # FluidInkCanvas WebGL background
│   ├── chrome/       # Navbar, CommandPalette, ProjectDrawer, Toast
│   ├── simulators/   # SeazeraSplitLens & GestureControlDemo
│   └── ui/           # SpotlightCard, MagneticButton, ErrorBoundary
├── data/             # Typed portfolio content (portfolio.ts)
├── lib/              # Motion & WebGL helpers
└── sections/         # Hero, Work, Impact, Experience, Contact
tests/                # Vitest unit & integration suites
public/               # Portrait, favicon, resume.pdf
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
