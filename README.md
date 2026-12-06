# Abdullah Hussien — AI Engineer Portfolio

Live at **[abdullahhussien.me](https://abdullahhussien.me)** · Deployed via GitHub Pages (GitHub Actions)

Editorial, daylight-first personal portfolio presenting production AI engineering work, interactive computer vision simulators, verified impact metrics, and resume access.

## Highlights

- **Fluid Ink WebGL Canvas** — Custom interactive background surface (`FluidInkCanvas`) with WebGL capability fallback (`src/lib/webgl.ts`) and error boundary isolation.
- **Interactive Project Simulators** — Client-side visual demos for **SeaZera** (`SeazeraSplitLens` pathology & segmentation preview) and the **Hand Gesture Recognition System** (`GestureControlDemo` 10-command preview).
- **Editorial Spotlight Cards & Project Drawer** — Pointer-tracked daylight surfaces (`SpotlightCard`), magnetic controls (`MagneticButton`), and an accessible slide-over drawer (`ProjectDrawer`) with managed focus (`modalFocus.ts`).
- **Command Palette** — Keyboard-first quick navigation (`CommandPalette`) across sections, links, and resume download.
- **Smooth Motion & Scroll** — Choreographed transitions powered by GSAP and Lenis (`src/lib/motion.ts`).
- **Automated Test Suite** — Vitest + Testing Library coverage across data integrity, chrome navigation, interactive demos, hero rendering, and app integration (`tests/`).

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & Language** | React 19, TypeScript 5.8, Vite 6 |
| **Styling & Icons** | Tailwind CSS 4 (`@tailwindcss/vite`), Lucide React |
| **Animation & Scroll** | GSAP (`@gsap/react`), Lenis, custom WebGL |
| **Testing** | Vitest 3, Testing Library (`@testing-library/react`, `user-event`, `jest-dom`), jsdom |
| **Deployment** | GitHub Pages (`abdullahhussien.me`, HTTPS enforced) via GitHub Actions |

## Project Structure

```text
src/
├── components/
│   ├── canvas/       # FluidInkCanvas WebGL background
│   ├── chrome/       # Navbar, CommandPalette, ProjectDrawer, Toast, focus helper
│   ├── simulators/   # SeazeraSplitLens & GestureControlDemo interactive previews
│   └── ui/           # SpotlightCard, MagneticButton, ErrorBoundary
├── data/             # Typed portfolio content (portfolio.ts)
├── lib/              # Motion & WebGL helpers
└── sections/         # Hero, Work, Impact, Experience, Contact
tests/                # Vitest unit & integration test suites
public/               # Static assets (portrait, favicon, resume.pdf)
```

## Local Development

```bash
npm install
npm run dev        # Start Vite dev server
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Run local development server |
| `npm run build` | Type-check (`tsc --noEmit`) and build production bundle |
| `npm run preview` | Preview production build locally |
| `npm run typecheck` | Run TypeScript type checks without emitting files |
| `npm test` | Run full Vitest test suite once (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |

## Links

- **Live Site:** [abdullahhussien.me](https://abdullahhussien.me)
- **GitHub Profile:** [github.com/Abdullah-dev2](https://github.com/Abdullah-dev2)
- **LinkedIn:** [linkedin.com/in/abdullah-hussein-0a7334258](https://www.linkedin.com/in/abdullah-hussein-0a7334258)
- **Contact:** [abdullahhussien200377@gmail.com](mailto:abdullahhussien200377@gmail.com)
