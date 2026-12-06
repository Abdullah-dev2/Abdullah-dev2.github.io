# Kinetic Systems Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify Abdullah Hussien's Awwwards-grade static portfolio (`abdullahhussien.me`) featuring a reactive Three.js GLSL shader hero, GSAP 3.13 + Lenis motion choreography, 5 playable interactive AI system simulators grounded in his real 2025–2026 GitHub commits, and automated GitHub Pages deployment.

**Architecture:** Pure static React 19 + TypeScript (strict) + Vite 6 + Tailwind CSS v4 single-page application split into isolated data (`src/data/portfolio.ts`), engine utilities (`src/lib/*`), lazy-loaded raw `three` WebGL chunks (`src/components/canvas/*`), 5 deterministic self-contained simulator widgets (`src/components/simulators/*`), bespoke interactive chrome (`src/components/chrome/*`), and 5 vertical page acts (`src/sections/*`).

**Tech Stack:** React 19, TypeScript 5.8+, Vite 6, Tailwind CSS v4, GSAP 3.13+ (`ScrollTrigger`, `SplitText`, `Flip`, `ScrambleTextPlugin`, `DrawSVGPlugin`), `@gsap/react`, `lenis`, `motion`, `three` (`@types/three`), `lucide-react`, `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`.

## Global Constraints

- **Deployment:** Pure static output targeting GitHub Pages at `abdullahhussien.me` (`public/CNAME` = `abdullahhussien.me`, `.github/workflows/deploy.yml`).
- **Palette (Anti-Slop):** Obsidian `#07080A`, Graphite `#0E1014`, Steel `#161920`, Warm Bone `#F4F0E8`, Ash Slate `#9CA1AC`, Muted `#666B76`, Signal Vermilion `#FF5C1A`, Telemetry Lime `#C8FF3D`. Zero generic purple/cyan AI gradients; zero gradient text; zero nested cards; zero one-sided accent bars on rounded boxes; zero `feTurbulence` grain.
- **Typography:** `Syne` (display 700/800, tracking `-0.02em` to `-0.03em`), `Instrument Serif` (italic selective accent), `DM Sans` (body), `JetBrains Mono` (`tabular-nums` for telemetry/code/specs). No eyebrow kickers above every heading; sentence case on controls; active-voice CTAs.
- **Browser Surfaces:** Custom `::selection`, `caret-color`, scrollbar, and `:focus-visible` rings themed from palette tokens.
- **Honesty & Confidentiality:** Named Adwat/GoCare/Wizlly/NEO/Nayara/Seazera case studies with zero broken private GitHub links (show `Private Production System` badge); public repos (`AniBot`, `Medical-Chatbot`, `YOLO_MODEL`) link to real GitHub & Hugging Face Spaces URLs. Label interactive simulator datasets honestly as `Interactive simulation`.
- **GSAP & Three.js Hygiene:** Use `useGSAP(() => ..., { scope })` + `contextSafe` for React cleanup; `gsap.quickTo()` for pointer followers; keep content visible in default state so script failure never blanks the page; end every Three.js `ShaderMaterial` fragment shader with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`; avoid deprecated `THREE.Clock`; clamp DPR ≤ 2; pause offscreen WebGL via `IntersectionObserver`; dispose all GPU resources on unmount; wrap WebGL canvases in `ErrorBoundary` + `canUseWebGL()` fallback.
- **Accessibility & Motion:** Full `prefers-reduced-motion` support; desktop-only `CustomCursor` on `(pointer: fine)`; keyboard navigation (`⌘K`/`Ctrl+K`, `Tab`, `Esc`, arrow keys); `aria-live="polite"` on dynamic status feedback; Web Audio synth strictly muted by default (opt-in toggle).
- **Secrets Hygiene:** Never read or touch any `.env` file anywhere.

---

## File Structure Overview

- `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `.github/workflows/deploy.yml` — Build, test, font loading, and GitHub Pages CI/CD
- `public/CNAME`, `public/favicon.svg`, `public/resume.pdf` — Custom domain, geometric brand icon, valid downloadable 1-page ATS starter resume PDF
- `src/index.css` — Tailwind v4 import, CSS custom properties, typography utilities, themed browser surfaces, reduced-motion overrides
- `src/data/portfolio.ts` — Single typed source of truth for profile, metrics, featured case studies, simulator presets, bento projects, timeline, education/honors, certifications
- `src/lib/motion.ts` — GSAP plugin registration, Lenis-ScrollTrigger binding, `prefersReducedMotion()`
- `src/lib/audio.ts` — Zero-asset Web Audio API procedural sound engine
- `src/lib/webgl.ts` — WebGL capability probe, DPR clamp, visibility-gated `rAF` loop helper
- `src/components/ui/` — `ErrorBoundary.tsx`, `MagneticButton.tsx`, `SpotlightCard.tsx`, `ScrambleText.tsx`
- `src/components/chrome/` — `BootPreloader.tsx`, `Navbar.tsx`, `ChapterRail.tsx`, `CustomCursor.tsx`, `CommandPalette.tsx`, `CaseStudyDrawer.tsx`
- `src/components/canvas/` — `HeroShaderCanvas.tsx` (lazy WebGL GLSL shader), `FitOut3DRoomCanvas.tsx` (lazy Three.js interactive 3D room)
- `src/components/simulators/` — `AdwatGatewaySim.tsx`, `LlmCouncilSim.tsx`, `FitOutPipelineSim.tsx`, `GoCareSuiteSim.tsx`, `SeazeraSplitLens.tsx`
- `src/sections/` — `HeroSection.tsx`, `SystemsSection.tsx`, `MoreWorkSection.tsx`, `TimelineSection.tsx`, `ContactSection.tsx`
- `src/App.tsx`, `src/main.tsx` — Application assembly
- `tests/` — Vitest + Testing Library suite covering config, data integrity, libs, chrome, Hero, all 5 simulators, sections, and full app integration

---

### Task 1: Project Scaffold, Design Tokens, Deployment Config & Starter Resume PDF

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `.gitignore`
- Create: `.github/workflows/deploy.yml`
- Create: `public/CNAME`
- Create: `public/favicon.svg`
- Create: `public/resume.pdf` (generated via script, verified non-empty valid `%PDF-1.4`)
- Create: `src/index.css`
- Create: `src/main.tsx`
- Create: `src/App.tsx` (minimal bootstrap placeholder replaced in Task 8)
- Test: `tests/setup.ts`, `tests/scaffold.test.ts`

**Interfaces:**
- Consumes: Node 24 / npm 11, Python 3.13 (for generating crisp minimal valid `public/resume.pdf`)
- Produces: Working Vite 6 + Tailwind v4 + Vitest + TypeScript strict build environment, CSS design tokens (`--bg-void`, `--bg-plate`, `--bg-steel`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--accent-signal`, `--accent-telemetry`), `public/CNAME`, `public/resume.pdf`, `.github/workflows/deploy.yml`

- [ ] **Step 1: Write `package.json`, `tsconfig.json`, `vite.config.ts`, `.gitignore`**

Create `package.json`:
```json
{
  "name": "abdullah-hussien-portfolio",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@gsap/react": "^2.1.2",
    "gsap": "^3.13.0",
    "lenis": "^1.3.1",
    "lucide-react": "^0.511.0",
    "motion": "^12.12.1",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "three": "^0.176.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.7",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.3.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/node": "^22.15.18",
    "@types/react": "^19.1.4",
    "@types/react-dom": "^19.1.4",
    "@types/three": "^0.176.0",
    "@vitejs/plugin-react": "^4.4.1",
    "jsdom": "^26.1.0",
    "tailwindcss": "^4.1.7",
    "typescript": "^5.8.3",
    "vite": "^6.3.5",
    "vitest": "^3.1.4"
  }
}
```

Create `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

Create `vite.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-vendor': ['three'],
          'motion-vendor': ['gsap', '@gsap/react', 'lenis', 'motion'],
          'react-vendor': ['react', 'react-dom', 'lucide-react'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: false,
  },
});
```

Create `.gitignore`:
```gitignore
node_modules/
dist/
.DS_Store
*.local
.env
.env.*
coverage/
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: Exit code 0, `node_modules/` and `package-lock.json` generated with zero peer dependency errors.

- [ ] **Step 3: Create `index.html`, `src/index.css`, `public/CNAME`, `public/favicon.svg`, `.github/workflows/deploy.yml`, starter `public/resume.pdf`, `src/main.tsx`, minimal `src/App.tsx`**

Create `public/CNAME`:
```text
abdullahhussien.me
```

Create `public/favicon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#07080A"/>
  <rect x="2" y="2" width="60" height="60" rx="12" stroke="#F4F0E8" stroke-opacity="0.14" stroke-width="2"/>
  <path d="M16 46L27 18H31.5L42.5 46H37.2L34.4 38.6H24.1L21.3 46H16ZM25.7 34.2H32.8L29.25 24.4L25.7 34.2Z" fill="#F4F0E8"/>
  <circle cx="47" cy="43" r="4" fill="#FF5C1A"/>
</svg>
```

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy Portfolio to GitHub Pages

on:
  push:
    branches: ['main']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: 'pages'
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

Create `index.html`:
```html
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Abdullah Hussien — AI Systems & Full-Stack Engineer</title>
    <meta
      name="description"
      content="Portfolio of Abdullah Hussien — AI Systems & Full-Stack Engineer building production multi-agent orchestration, enterprise AI gateways, 3D generative pipelines, and sub-200ms ML services."
    />
    <meta property="og:title" content="Abdullah Hussien — AI Systems & Full-Stack Engineer" />
    <meta
      property="og:description"
      content="Production LLM orchestration, enterprise AI platforms, generative 3D/BIM pipelines, and computer vision systems."
    />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://abdullahhussien.me" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Syne:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `src/index.css`:
```css
@import "tailwindcss";

@theme {
  --font-display: "Syne", ui-sans-serif, system-ui, sans-serif;
  --font-serif: "Instrument Serif", Georgia, serif;
  --font-sans: "DM Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  --color-void: #07080A;
  --color-plate: #0E1014;
  --color-steel: #161920;
  --color-bone: #F4F0E8;
  --color-slate: #9CA1AC;
  --color-muted: #666B76;
  --color-signal: #FF5C1A;
  --color-telemetry: #C8FF3D;
}

:root {
  --bg-void: #07080A;
  --bg-plate: #0E1014;
  --bg-steel: #161920;
  --border-hairline: rgba(244, 240, 232, 0.09);
  --border-strong: rgba(244, 240, 232, 0.18);
  --border-active: rgba(255, 92, 26, 0.45);
  --ink-primary: #F4F0E8;
  --ink-secondary: #9CA1AC;
  --ink-muted: #666B76;
  --accent-signal: #FF5C1A;
  --accent-telemetry: #C8FF3D;
  color-scheme: dark;
}

@layer base {
  html {
    background-color: var(--bg-void);
    color: var(--ink-primary);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
    scroll-behavior: auto;
  }

  body {
    margin: 0;
    min-height: 100vh;
    background-color: var(--bg-void);
    color: var(--ink-primary);
    overflow-x: hidden;
    caret-color: var(--accent-signal);
  }

  ::selection {
    background-color: rgba(255, 92, 26, 0.32);
    color: var(--ink-primary);
  }

  :focus-visible {
    outline: 2px solid var(--accent-signal);
    outline-offset: 3px;
    border-radius: 4px;
  }

  a {
    text-underline-offset: 4px;
  }

  /* Custom subtle dark scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  ::-webkit-scrollbar-track {
    background: var(--bg-void);
  }
  ::-webkit-scrollbar-thumb {
    background: rgba(244, 240, 232, 0.14);
    border-radius: 999px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 92, 26, 0.55);
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

.foundry-plate {
  background-color: var(--bg-plate);
  border: 1px solid var(--border-hairline);
  border-radius: 14px;
}

.foundry-hairline {
  border-color: var(--border-hairline);
}

/* Pointer-tracked radial border spotlight */
.spotlight-surface {
  position: relative;
  background-color: var(--bg-plate);
  border: 1px solid var(--border-hairline);
  border-radius: 14px;
  transition: border-color 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.spotlight-surface::before {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1px;
  background: radial-gradient(
    360px circle at var(--spot-x, -200px) var(--spot-y, -200px),
    rgba(255, 92, 26, 0.42),
    rgba(244, 240, 232, 0.08) 45%,
    transparent 75%
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  opacity: 0;
  transition: opacity 240ms ease;
}

.spotlight-surface:hover::before {
  opacity: 1;
}

@keyframes marquee-scroll {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-50%, 0, 0);
  }
}

.animate-marquee {
  animation: marquee-scroll 34s linear infinite;
}

@keyframes pulse-live {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.85);
  }
}

.pulse-telemetry {
  animation: pulse-live 2.2s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-marquee,
  .pulse-telemetry {
    animation: none !important;
  }
  .spotlight-surface::before {
    display: none;
  }
}
```

Generate a clean, genuine 1-page valid PDF `public/resume.pdf` using a quick inline Python script (pure stdlib PDF 1.4 writer with Abdullah Hussien's real verified resume data — name, contact, summary, Adwat / Seazera / iSchool experience, key systems, B.Sc. AI, Microsoft LSA & IBM DEPI Top 10 honors, certifications) so `public/resume.pdf` is immediately downloadable and clean, and can be replaced anytime.

Create `src/main.tsx` and minimal `src/App.tsx`:
```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```tsx
// src/App.tsx
export default function App() {
  return <main id="main-content">Abdullah Hussien Portfolio</main>;
}
```

- [ ] **Step 4: Write `tests/setup.ts` and `tests/scaffold.test.ts` and verify**

Create `tests/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
  root = null;
  rootMargin = '';
  thresholds = [];
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: MockIntersectionObserver,
});

class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: MockResizeObserver,
});
```

Create `tests/scaffold.test.ts`:
```ts
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Deployment and static asset scaffold', () => {
  it('configures public/CNAME for abdullahhussien.me', () => {
    const cnamePath = resolve(process.cwd(), 'public/CNAME');
    expect(existsSync(cnamePath)).toBe(true);
    expect(readFileSync(cnamePath, 'utf-8').trim()).toBe('abdullahhussien.me');
  });

  it('ships a valid starter public/resume.pdf', () => {
    const pdfPath = resolve(process.cwd(), 'public/resume.pdf');
    expect(existsSync(pdfPath)).toBe(true);
    const header = readFileSync(pdfPath).subarray(0, 5).toString('ascii');
    expect(header).toBe('%PDF-');
  });

  it('includes GitHub Pages workflow', () => {
    const wfPath = resolve(process.cwd(), '.github/workflows/deploy.yml');
    expect(existsSync(wfPath)).toBe(true);
    expect(readFileSync(wfPath, 'utf-8')).toContain('actions/deploy-pages@v4');
  });
});
```

Run: `npm test && npm run build` (PowerShell: `npm test; if ($LASTEXITCODE -eq 0) { npm run build }`)
Expected: All 3 scaffold tests PASS, `dist/CNAME` and `dist/resume.pdf` exist.

- [ ] **Step 5: Commit**

```powershell
git add package.json package-lock.json tsconfig.json vite.config.ts index.html .gitignore .github public src tests
git commit -m "chore: scaffold Vite React 19 Tailwind v4 GSAP Three.js portfolio"
```

---

### Task 2: Typed Portfolio Data Source & Core Motion / Audio / WebGL Libraries

**Files:**
- Create: `src/data/portfolio.ts`
- Create: `src/lib/motion.ts`
- Create: `src/lib/audio.ts`
- Create: `src/lib/webgl.ts`
- Test: `tests/portfolio-data.test.ts`, `tests/core-libs.test.ts`

**Interfaces:**
- Consumes: `gsap`, `@gsap/react`, `gsap/ScrollTrigger`, `gsap/SplitText`, `gsap/Flip`, `gsap/ScrambleTextPlugin`, `lenis`
- Produces:
  - `PROFILE`, `METRICS`, `TECH_MARQUEE`, `FEATURED_SYSTEMS`, `LAB_PROJECTS`, `TIMELINE`, `EDUCATION`, `HONORS`, `CERTIFICATIONS`, `SIMULATOR_DATA` plus TypeScript interfaces `FeaturedSystem`, `LabProject`, `LabCategory`, `TimelineItem`, `SimulatorId`
  - `registerMotionPlugins()`, `prefersReducedMotion()`, `createLenisController()`
  - `soundEngine` (`isEnabled()`, `toggle()`, `setEnabled(v)`, `playTick()`, `playConfirm()`, `playStageChime(step)`)
  - `canUseWebGL()`, `getClampedDpr()`, `observeElementVisibility(el, onChange)`

- [ ] **Step 1: Write failing tests in `tests/portfolio-data.test.ts` and `tests/core-libs.test.ts`**

`tests/portfolio-data.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import {
  PROFILE,
  METRICS,
  FEATURED_SYSTEMS,
  LAB_PROJECTS,
  TIMELINE,
  CERTIFICATIONS,
} from '../src/data/portfolio';

describe('Portfolio data integrity', () => {
  it('contains verified contact and profile URLs with no placeholders', () => {
    expect(PROFILE.name).toBe('Abdullah Hussien');
    expect(PROFILE.email).toBe('abdullahhussien200377@gmail.com');
    expect(PROFILE.githubUrl).toBe('https://github.com/Abdullah-dev2');
    expect(PROFILE.linkedinUrl).toBe('https://www.linkedin.com/in/abdullah-hussein-0a7334258/');
    expect(PROFILE.domain).toBe('abdullahhussien.me');
    expect(PROFILE.resumePath).toBe('/resume.pdf');
  });

  it('defines 4 flagship systems with simulator ids and zero dead private repo links', () => {
    expect(FEATURED_SYSTEMS).toHaveLength(4);
    const ids = FEATURED_SYSTEMS.map((s) => s.simulatorId);
    expect(ids).toEqual(['adwat-gateway', 'llm-council', 'ai-fitout', 'gocare-suite']);
    for (const sys of FEATURED_SYSTEMS) {
      expect(sys.visibility).toBe('private');
      expect(sys.repoUrl).toBeUndefined();
      expect(sys.highlights.length).toBeGreaterThanOrEqual(3);
      expect(sys.dossier.decisions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('includes public GitHub and HF Space links for public open-source repos only', () => {
    const anibot = LAB_PROJECTS.find((p) => p.id === 'anibot');
    expect(anibot?.repoUrl).toBe('https://github.com/Abdullah-dev2/Anime-Recommendation-System');
    expect(anibot?.liveUrl).toBe('https://huggingface.co/spaces/Orsted0/Anime-recommender');

    const med = LAB_PROJECTS.find((p) => p.id === 'medical-chatbot');
    expect(med?.repoUrl).toBe('https://github.com/Abdullah-dev2/Medical-Chatbot');

    const privateLab = LAB_PROJECTS.filter((p) => p.visibility === 'private');
    expect(privateLab.length).toBeGreaterThanOrEqual(3);
    for (const p of privateLab) {
      expect(p.repoUrl).toBeUndefined();
    }
  });

  it('exposes complete metrics, timeline, and certifications', () => {
    expect(METRICS).toHaveLength(4);
    expect(TIMELINE.length).toBeGreaterThanOrEqual(4);
    expect(CERTIFICATIONS.length).toBeGreaterThanOrEqual(5);
  });
});
```

`tests/core-libs.test.ts`:
```ts
import { describe, expect, it, vi } from 'vitest';
import { soundEngine } from '../src/lib/audio';
import { prefersReducedMotion } from '../src/lib/motion';
import { getClampedDpr } from '../src/lib/webgl';

describe('Core motion, audio, and WebGL helpers', () => {
  it('starts soundEngine muted by default and toggles cleanly without throwing', () => {
    soundEngine.setEnabled(false);
    expect(soundEngine.isEnabled()).toBe(false);
    expect(() => soundEngine.playTick()).not.toThrow();
    expect(soundEngine.toggle()).toBe(true);
    expect(soundEngine.isEnabled()).toBe(true);
    expect(() => soundEngine.playConfirm()).not.toThrow();
    soundEngine.setEnabled(false);
  });

  it('reads prefersReducedMotion from matchMedia', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValueOnce({
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as MediaQueryList);
    expect(prefersReducedMotion()).toBe(true);
  });

  it('clamps devicePixelRatio to max 2', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 3, configurable: true });
    expect(getClampedDpr(2)).toBe(2);
    Object.defineProperty(window, 'devicePixelRatio', { value: 1.5, configurable: true });
    expect(getClampedDpr(2)).toBe(1.5);
  });
});
```

- [ ] **Step 2: Run tests to confirm failure**

Run: `npx vitest run tests/portfolio-data.test.ts tests/core-libs.test.ts`
Expected: FAIL because `src/data/portfolio.ts` and `src/lib/*` do not exist yet.

- [ ] **Step 3: Implement `src/data/portfolio.ts`, `src/lib/motion.ts`, `src/lib/audio.ts`, `src/lib/webgl.ts`**

Implement `src/data/portfolio.ts` with all verified profile facts, 4 flagship systems with rich architectural dossiers grounded in Abdullah's exact commits, 7 Lab/Open-Source systems (Seazera CV featured + AniBot, Medical Chatbot, NEO, Wizlly, Nayara Abaya, YOLO Hand Gesture Recognition), simulator scenario presets, 5 timeline milestones, education, honors, and certifications.

Implement `src/lib/motion.ts`:
- Registers `useGSAP`, `ScrollTrigger`, `SplitText`, `Flip`, `ScrambleTextPlugin` idempotently
- Exports `prefersReducedMotion()` and `createLenisController()` hooking Lenis into `gsap.ticker` with proper teardown (`lenis.destroy()`, `gsap.ticker.remove`)

Implement `src/lib/audio.ts`:
- Muted by default, lazy-creates `AudioContext` only after explicit opt-in toggle, gracefully no-ops in environments without `AudioContext` (like jsdom), synthesizes crisp 28ms mechanical hover tick, warm confirmation chord, and ascending stage chime.

Implement `src/lib/webgl.ts`:
- `canUseWebGL()`: safely tests `canvas.getContext('webgl2') || canvas.getContext('webgl')` inside try/catch
- `getClampedDpr(max = 2)`
- `observeElementVisibility(element, callback)` using `IntersectionObserver`

- [ ] **Step 4: Run tests and verify pass**

Run: `npx vitest run tests/portfolio-data.test.ts tests/core-libs.test.ts`
Expected: PASS (all tests green).

- [ ] **Step 5: Commit**

```powershell
git add src/data/portfolio.ts src/lib tests/portfolio-data.test.ts tests/core-libs.test.ts
git commit -m "feat: add typed portfolio data model and motion/audio/webgl libraries"
```

---

### Task 3: Tactile UI Primitives & Global Chrome (`ui/*`, `chrome/*`)

**Files:**
- Create: `src/components/ui/ErrorBoundary.tsx`
- Create: `src/components/ui/MagneticButton.tsx`
- Create: `src/components/ui/SpotlightCard.tsx`
- Create: `src/components/ui/ScrambleText.tsx`
- Create: `src/components/chrome/BootPreloader.tsx`
- Create: `src/components/chrome/Navbar.tsx`
- Create: `src/components/chrome/ChapterRail.tsx`
- Create: `src/components/chrome/CustomCursor.tsx`
- Create: `src/components/chrome/CommandPalette.tsx`
- Create: `src/components/chrome/CaseStudyDrawer.tsx`
- Test: `tests/chrome.test.tsx`

**Interfaces:**
- Consumes: `PROFILE`, `FEATURED_SYSTEMS`, `LAB_PROJECTS`, `FeaturedSystem` from `src/data/portfolio.ts`; `soundEngine` from `src/lib/audio.ts`; `prefersReducedMotion` from `src/lib/motion.ts`
- Produces:
  - `ErrorBoundary({ fallback, children })`
  - `MagneticButton({ as, href, onClick, cursorLabel, variant, children, ... })`
  - `SpotlightCard({ children, className, ... })`
  - `ScrambleText({ text, className })`
  - `BootPreloader({ onComplete })`
  - `Navbar({ onOpenPalette, soundEnabled, onToggleSound, onNavigate })`
  - `ChapterRail({ activeChapter, progress, onSelectChapter })`
  - `CustomCursor()` (desktop `pointer: fine` only, driven by `gsap.quickTo`)
  - `CommandPalette({ isOpen, onClose, onNavigate, onInspectSystem, onCopyEmail, soundEnabled, onToggleSound })`
  - `CaseStudyDrawer({ system, onClose })`

- [ ] **Step 1: Write failing test `tests/chrome.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CommandPalette } from '../src/components/chrome/CommandPalette';
import { CaseStudyDrawer } from '../src/components/chrome/CaseStudyDrawer';
import { ErrorBoundary } from '../src/components/ui/ErrorBoundary';
import { FEATURED_SYSTEMS } from '../src/data/portfolio';

describe('Interactive chrome components', () => {
  it('filters commands and triggers system inspection in CommandPalette', async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();
    const onClose = vi.fn();
    render(
      <CommandPalette
        isOpen={true}
        onClose={onClose}
        onNavigate={vi.fn()}
        onInspectSystem={onInspect}
        onCopyEmail={vi.fn()}
        soundEnabled={false}
        onToggleSound={vi.fn()}
      />
    );

    const input = screen.getByPlaceholderText(/jump to a system/i);
    await user.type(input, 'Council');
    await user.click(screen.getByText(/Multi-Model & Persona LLM Council/i));

    expect(onInspect).toHaveBeenCalledWith(FEATURED_SYSTEMS[1]);
    expect(onClose).toHaveBeenCalled();
  });

  it('renders architecture dossier details in CaseStudyDrawer and closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<CaseStudyDrawer system={FEATURED_SYSTEMS[0]} onClose={onClose} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(FEATURED_SYSTEMS[0].title)).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('renders fallback UI when ErrorBoundary catches a child crash', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenCanvas(): null {
      throw new Error('WebGL boom');
    }
    render(
      <ErrorBoundary fallback={<div>Fallback Surface</div>}>
        <BrokenCanvas />
      </ErrorBoundary>
    );
    expect(screen.getByText('Fallback Surface')).toBeInTheDocument();
    spy.mockRestore();
  });
});
```

- [ ] **Step 2: Run test to confirm failure**

Run: `npx vitest run tests/chrome.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement all `ui/*` and `chrome/*` components**

Key implementation details:
- `CustomCursor.tsx`: checks `window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion()`. Uses `gsap.quickTo(dot, 'x', ...)` and `gsap.quickTo(ring, 'x', ...)` for zero-allocation 60fps tracking; reads nearest `[data-cursor]` label on pointer move.
- `MagneticButton.tsx`: keeps outer hit area stationary while translating only inner `.magnetic-inner` child (preventing edge hover flicker per `impeccable/animate.md`).
- `SpotlightCard.tsx`: updates `--spot-x` / `--spot-y` CSS custom properties on mouse move (zero React re-renders).
- `BootPreloader.tsx`: checks `sessionStorage.getItem('ah_boot_seen')` and `prefersReducedMotion()`; if either is true, calls `onComplete()` immediately without rendering overlay. Otherwise runs crisp 0.75s tabular `00 -> 100` count and clip-path curtain lift.
- `CommandPalette.tsx`: accessible dialog (`role="dialog"`, `aria-modal="true"`), keyboard arrow navigation + `Enter` + `Escape`, fuzzy matches systems, chapters, public demos, Copy Email, Resume Download, and Sound toggle.
- `CaseStudyDrawer.tsx`: animated slide-over panel with `Escape` close, backdrop click close, clear `Private Production System` badge, Problem / Architecture / Key Engineering Decisions / Stack layout.

- [ ] **Step 4: Run test and verify pass**

Run: `npx vitest run tests/chrome.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/ui src/components/chrome tests/chrome.test.tsx
git commit -m "feat: add tactile UI primitives, custom cursor, command palette, and dossier drawer"
```

---

### Task 4: Reactive WebGL GLSL Hero Shader & Act 01 Hero Section

**Files:**
- Create: `src/components/canvas/HeroShaderCanvas.tsx`
- Create: `src/sections/HeroSection.tsx`
- Test: `tests/hero.test.tsx`

**Interfaces:**
- Consumes: `PROFILE`, `METRICS`, `TECH_MARQUEE` from `src/data/portfolio.ts`; `canUseWebGL`, `getClampedDpr`, `observeElementVisibility` from `src/lib/webgl.ts`; `prefersReducedMotion` from `src/lib/motion.ts`; `ErrorBoundary`, `MagneticButton`
- Produces:
  - Default export `HeroShaderCanvas` (lazy-loadable)
  - `HeroSection({ onExploreSystems, onOpenPalette })`

- [ ] **Step 1: Write failing test `tests/hero.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HeroSection } from '../src/sections/HeroSection';

describe('HeroSection', () => {
  it('renders positioning headline, telemetry metrics, and triggers CTAs', async () => {
    const user = userEvent.setup();
    const onExplore = vi.fn();
    const onPalette = vi.fn();
    render(<HeroSection onExploreSystems={onExplore} onOpenPalette={onPalette} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Engineering/i);
    expect(screen.getByText('450+')).toBeInTheDocument();
    expect(screen.getByText('<200ms')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Explore Systems/i }));
    expect(onExplore).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Command Palette/i }));
    expect(onPalette).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/hero.test.tsx`
Expected: FAIL with missing `HeroSection`.

- [ ] **Step 3: Implement `HeroShaderCanvas.tsx` and `HeroSection.tsx`**

`HeroShaderCanvas.tsx` specifics:
- Uses raw `three` (`WebGLRenderer`, `PerspectiveCamera`, `PlaneGeometry(10, 6.5, 96, 64)` displaced in vertex shader by multi-octave 3D simplex noise + pointer ripple uniform `uPointer` + scroll progress uniform `uScroll`).
- Fragment shader computes view-space displaced normal via `dFdx`/`dFdy`, view-space Fresnel rim glow blending Obsidian `#07080A`, Machined Graphite `#161920`, Molten Vermilion `#FF5C1A` contour ridges, and whisper-thin Telemetry Lime `#C8FF3D` crest highlights, ending with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`.
- Adds subtle floating instanced geometric data particles (`Points` with additive vertex glow) synchronized to the undulating topological mesh.
- Uses `performance.now()` (never deprecated `THREE.Clock`), clamps DPR ≤ 2, pauses rAF when scrolled out of viewport via `observeElementVisibility`, handles `webglcontextlost`, and disposes geometry/material/renderer cleanly on unmount.
- Exports a crisp `HeroFallbackSurface` CSS radial architectural contour backdrop used both in `Suspense` and when `canUseWebGL()` is false or `prefersReducedMotion()` is true.

`HeroSection.tsx` specifics:
- Lazy-loads `HeroShaderCanvas` wrapped in `ErrorBoundary` + `Suspense`.
- Uses `useGSAP` with scoped ref to run a single confident hero choreography (keeping default visible state safe, using `gsap.from` with `expo.out` deceleration and zero scattered loops).
- Renders clean asymmetric Syne display headline + Instrument Serif italic focal accent + concise value proposition + dual `MagneticButton` CTAs + 4 tabular telemetry figures + velocity-reactive tech marquee.

- [ ] **Step 4: Run test and verify pass**

Run: `npx vitest run tests/hero.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/canvas/HeroShaderCanvas.tsx src/sections/HeroSection.tsx tests/hero.test.tsx
git commit -m "feat: implement GLSL topological WebGL hero shader and HeroSection"
```

---

### Task 5: Interactive Simulators 1 & 2 — Adwat AI Platform Gateway & LLM Council Deliberation

**Files:**
- Create: `src/components/simulators/AdwatGatewaySim.tsx`
- Create: `src/components/simulators/LlmCouncilSim.tsx`
- Test: `tests/simulators-platform-council.test.tsx`

**Interfaces:**
- Consumes: `SIMULATOR_DATA` from `src/data/portfolio.ts`; `soundEngine` from `src/lib/audio.ts`; `useGSAP` from `@gsap/react`
- Produces:
  - `AdwatGatewaySim({ autoTriggerKey? })`
  - `LlmCouncilSim({ autoTriggerKey? })`

- [ ] **Step 1: Write failing test `tests/simulators-platform-council.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AdwatGatewaySim } from '../src/components/simulators/AdwatGatewaySim';
import { LlmCouncilSim } from '../src/components/simulators/LlmCouncilSim';

describe('AdwatGatewaySim and LlmCouncilSim', () => {
  it('switches gateway routing scenarios and updates USD cost + audit log', async () => {
    const user = userEvent.setup();
    render(<AdwatGatewaySim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /GoCare External Probe/i }));
    expect(screen.getByText(/\/v1\.5b\/health/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Admin Security Audit/i }));
    expect(screen.getByText(/strict CSP|forwarded-IP/i)).toBeInTheDocument();
  });

  it('runs 3-stage LLM Council deliberation and switches executive prompts', async () => {
    const user = userEvent.setup();
    render(<LlmCouncilSim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Run Deliberation/i }));
    expect(screen.getByText(/Stage 1|Stage 2|Stage 3|Executive Verdict/i)).toBeInTheDocument();

    const promptButtons = screen.getAllByRole('button', { name: /Prompt/i });
    expect(promptButtons.length).toBeGreaterThanOrEqual(2);
    await user.click(promptButtons[1]);
    expect(screen.getByText(/Prompt 2/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/simulators-platform-council.test.tsx`
Expected: FAIL with missing simulator modules.

- [ ] **Step 3: Implement `AdwatGatewaySim.tsx` and `LlmCouncilSim.tsx`**

- `AdwatGatewaySim.tsx`:
  - Crisp architectural SVG topology diagram connecting: `Workspace Client` → `Nginx · Strict CSP` → `FastAPI Async Gateway` → branching to `PostgreSQL 16 + Redis`, `GoCare External Prober`, and `USD Credit Meter`.
  - Clicking any of the 3 scenario buttons animates glowing vermilion/lime signal packets along the active SVG route paths, lights up active nodes, updates tabular real-provider USD cost readout (`$0.0042` / `$0.0000` / `$0.0008`), updates latency readout, and appends a live structured audit log trace.
- `LlmCouncilSim.tsx`:
  - Interactive semi-circular boardroom diagram with 3 anonymous model seats (`Seat A`, `Seat B`, `Seat C`), `Devil's Advocate`, and central `Neutral Chairman`.
  - Two realistic executive prompt tabs + **Run Deliberation** button (plus direct Stage 1 / Stage 2 / Stage 3 step pills so users can either watch the choreographed 3-stage animation or jump directly to any stage!).
  - Stage 1 lights independent stance pills (`Support`, `Conditional`, `Oppose`) and LangSmith stage token/cost ticks; Stage 2 animates SVG cross-review critique arcs + Devil's Advocate risk badge; Stage 3 reveals the Chairman's Executive Verdict card (Consensus, Unresolved Disagreement, Action Items, Total Run Cost).

- [ ] **Step 4: Run test and verify pass**

Run: `npx vitest run tests/simulators-platform-council.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/simulators/AdwatGatewaySim.tsx src/components/simulators/LlmCouncilSim.tsx tests/simulators-platform-council.test.tsx
git commit -m "feat: add interactive Adwat AI Gateway and LLM Council simulators"
```

---

### Task 6: Interactive Simulators 3 & 4 — AI Fit-Out 3D Pipeline & GoCare AI Suite

**Files:**
- Create: `src/components/canvas/FitOut3DRoomCanvas.tsx`
- Create: `src/components/simulators/FitOutPipelineSim.tsx`
- Create: `src/components/simulators/GoCareSuiteSim.tsx`
- Test: `tests/simulators-fitout-gocare.test.tsx`

**Interfaces:**
- Consumes: `SIMULATOR_DATA` from `src/data/portfolio.ts`; `three`; `canUseWebGL`, `getClampedDpr`, `observeElementVisibility` from `src/lib/webgl.ts`; `ErrorBoundary`
- Produces:
  - Default export `FitOut3DRoomCanvas({ stage })` (`stage: 0 | 1 | 2 | 3`)
  - `FitOutPipelineSim()`
  - `GoCareSuiteSim()`

- [ ] **Step 1: Write failing test `tests/simulators-fitout-gocare.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FitOutPipelineSim } from '../src/components/simulators/FitOutPipelineSim';
import { GoCareSuiteSim } from '../src/components/simulators/GoCareSuiteSim';

describe('FitOutPipelineSim and GoCareSuiteSim', () => {
  it('advances across all 4 AI Fit-Out pipeline stages with spec accuracy readout', async () => {
    const user = userEvent.setup();
    render(<FitOutPipelineSim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /AI Spec JSON/i }));
    expect(screen.getByText(/meeting_room_m01/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /3D \.blend \/ IFC/i }));
    expect(screen.getByText(/IFC4|Quantity Schedule/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Accuracy Check/i }));
    expect(screen.getByText(/98\.4%|100%/)).toBeInTheDocument();
  });

  it('switches GoCare AI Suite between Agents and Sub-200ms Recommender with EN/AR toggle', async () => {
    const user = userEvent.setup();
    render(<GoCareSuiteSim />);

    await user.click(screen.getByRole('button', { name: /Saudi Pricing Agent/i }));
    expect(screen.getByText(/SAR/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Sub-200ms Recommender/i }));
    expect(screen.getByText(/Cross-Sell/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /AR Model/i }));
    expect(screen.getByText(/AR/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/simulators-fitout-gocare.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement `FitOut3DRoomCanvas.tsx`, `FitOutPipelineSim.tsx`, and `GoCareSuiteSim.tsx`**

- `FitOut3DRoomCanvas.tsx`:
  - Real raw `three` 3D procedural architectural meeting room (floor grid, perimeter walls, glass partition, executive conference table, 8 ergonomic seats, recessed ceiling light bar, and floating BIM dimension guide lines).
  - Supports smooth mouse & touch horizontal/vertical orbit drag (`pointerdown`/`pointermove`/`pointerup` with momentum damping) + gentle idle turntable rotation.
  - Smoothly interpolates visual presentation based on `stage`:
    - Stage `0` (Brief): low-opacity spatial footprint grid + bounding box wireframe
    - Stage `1` (AI Spec JSON): bright vermilion wireframe extrusion + anchor dimension markers
    - Stage `2` (3D `.blend` / IFC): lit architectural solid materials with warm key light + cool rim light + subtle wireframe edges
    - Stage `3` (Accuracy Check): solid room + glowing telemetry-lime verification bounding frames pulsing across verified furniture & wall tolerances
  - Full GPU pause (`observeElementVisibility`), `webglcontextlost`, `.dispose()` cleanup, and crisp isometric SVG architectural fallback when WebGL is unavailable!
- `FitOutPipelineSim.tsx`:
  - 4-stage interactive tab bar + synchronized side/bottom telemetry card showing Brief prose (Stage 0), Structured JSON Spec (Stage 1), IFC4 Quantity Schedule (Stage 2), and Automated Accuracy Audit checkmarks (Stage 3).
- `GoCareSuiteSim.tsx`:
  - Mode switcher between **Agents** (sub-tabs: `Salon Aftercare Query` showing structured single-call LLM contract output vs `Saudi Pricing Agent` showing concurrent Serper competitor extraction + deduplication + Recommended SAR Price) and **Sub-200ms Recommender** (interactive catalog item selector + `EN Model` / `AR Model` toggle + live Cross-Sell / Upsell / Bundle ranked output + animated latency bar `142ms` + Hit Rate / NDCG metrics).

- [ ] **Step 4: Run test and verify pass**

Run: `npx vitest run tests/simulators-fitout-gocare.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/components/canvas/FitOut3DRoomCanvas.tsx src/components/simulators/FitOutPipelineSim.tsx src/components/simulators/GoCareSuiteSim.tsx tests/simulators-fitout-gocare.test.tsx
git commit -m "feat: add interactive 3D AI Fit-Out pipeline and GoCare AI Suite simulators"
```

---

### Task 7: Act 02 Systems Section, Seazera Split-Lens Scanner & Act 03 Lab Bento Section

**Files:**
- Create: `src/sections/SystemsSection.tsx`
- Create: `src/components/simulators/SeazeraSplitLens.tsx`
- Create: `src/sections/MoreWorkSection.tsx`
- Test: `tests/sections-systems-lab.test.tsx`

**Interfaces:**
- Consumes: `FEATURED_SYSTEMS`, `LAB_PROJECTS`, `FeaturedSystem`, `LabCategory` from `src/data/portfolio.ts`; all 4 flagship simulators; `SpotlightCard`, `MagneticButton`
- Produces:
  - `SystemsSection({ onInspectSystem, activeSimulatorTrigger })`
  - `SeazeraSplitLens()`
  - `MoreWorkSection()`

- [ ] **Step 1: Write failing test `tests/sections-systems-lab.test.tsx`**

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SystemsSection } from '../src/sections/SystemsSection';
import { MoreWorkSection } from '../src/sections/MoreWorkSection';
import { SeazeraSplitLens } from '../src/components/simulators/SeazeraSplitLens';

describe('SystemsSection, SeazeraSplitLens, and MoreWorkSection', () => {
  it('renders all 4 featured systems and invokes drawer inspection', async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();
    render(<SystemsSection onInspectSystem={onInspect} />);

    expect(screen.getByText('Adwat AI Platform')).toBeInTheDocument();
    expect(screen.getByText('Multi-Model & Persona LLM Council')).toBeInTheDocument();
    expect(screen.getByText('AI Fit-Out Pipeline')).toBeInTheDocument();
    expect(screen.getByText('GoCare AI Suite')).toBeInTheDocument();

    const inspectButtons = screen.getAllByRole('button', { name: /Inspect Architecture/i });
    expect(inspectButtons).toHaveLength(4);
    await user.click(inspectButtons[0]);
    expect(onInspect).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard/range control and U-Net vs YOLOv8m-seg toggle in SeazeraSplitLens', async () => {
    const user = userEvent.setup();
    render(<SeazeraSplitLens />);

    const slider = screen.getByRole('slider', { name: /Segmentation lens split/i });
    fireEvent.change(slider, { target: { value: '72' } });
    expect(slider).toHaveValue('72');

    await user.click(screen.getByRole('button', { name: /YOLOv8m-seg/i }));
    expect(screen.getByText(/YOLOv8m-seg/i)).toBeInTheDocument();
  });

  it('filters Bento projects by category and preserves valid public links', async () => {
    const user = userEvent.setup();
    render(<MoreWorkSection />);

    expect(screen.getByText(/AniBot/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Computer Vision' }));
    expect(screen.getByText(/Seazera/i)).toBeInTheDocument();
    expect(screen.queryByText(/Nayara Abaya/i)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/sections-systems-lab.test.tsx`
Expected: FAIL with missing modules.

- [ ] **Step 3: Implement `SystemsSection.tsx`, `SeazeraSplitLens.tsx`, and `MoreWorkSection.tsx`**

- `SystemsSection.tsx`:
  - Renders the 4 flagship systems in expansive alternating asymmetric split layouts (simulator stage taking ~58% width on desktop, narrative + verified engineering commits + stack pills + `Private Production System` badge + `Inspect Architecture` button taking ~42%).
  - Scoped `useGSAP` ScrollTrigger accent reveals on chapter boundaries (never hiding content if scripts fail).
- `SeazeraSplitLens.tsx`:
  - High-precision interactive SVG/Canvas aquaculture diagnostic visualizer comparing **Raw Specimen Frame** (left of split) vs **Pixel-Level Streptococcus Segmentation Mask** (right of split) with a draggable glowing telemetry split bar (supports pointer drag, touch drag, and accessible `<input type="range">` keyboard control).
  - Toggle between `U-Net (TF/Keras)` and `YOLOv8m-seg` to update mask contour geometry + Dice/IoU telemetry readout, paired with **ResNet50 (PyTorch)** 6-class tilapia classification confidence bars.
- `MoreWorkSection.tsx`:
  - Category filter bar (`All`, `AI & Agents`, `Computer Vision`, `Full-Stack`) with smooth `GSAP Flip` state capture/reflow animation (respecting `prefersReducedMotion()`).
  - Wide featured Seazera card hosting `SeazeraSplitLens`, plus crisp asymmetric Bento tiles for AniBot (GitHub + Live HF Space), Medical RAG Chatbot (GitHub), NEO Arabic LLM Eval, Wizlly Sonic Agent, Nayara Abaya E-Commerce, and YOLO Hand Gesture Recognition.

- [ ] **Step 4: Run test and verify pass**

Run: `npx vitest run tests/sections-systems-lab.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/sections/SystemsSection.tsx src/components/simulators/SeazeraSplitLens.tsx src/sections/MoreWorkSection.tsx tests/sections-systems-lab.test.tsx
git commit -m "feat: add Featured Systems section, Seazera split-lens CV scanner, and Lab bento"
```

---

### Task 8: Act 04 Timeline & Credentials, Act 05 Contact Finale & Full App Composition

**Files:**
- Create: `src/sections/TimelineSection.tsx`
- Create: `src/sections/ContactSection.tsx`
- Modify: `src/App.tsx`
- Test: `tests/app-integration.test.tsx`

**Interfaces:**
- Consumes: `TIMELINE`, `EDUCATION`, `HONORS`, `CERTIFICATIONS`, `PROFILE`, `FEATURED_SYSTEMS`; all chrome & section modules; `registerMotionPlugins`, `createLenisController`, `prefersReducedMotion`; `soundEngine`
- Produces: Complete `App` composing BootPreloader, CustomCursor, Navbar, ChapterRail, all 5 vertical acts, CommandPalette (`⌘K`), and CaseStudyDrawer

- [ ] **Step 1: Write failing integration test `tests/app-integration.test.tsx`**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App';

describe('Full portfolio integration', () => {
  it('mounts all 5 acts, opens Command Palette via Cmd+K, and copies email with feedback', async () => {
    sessionStorage.setItem('ah_boot_seen', '1');
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText(/Adwat Information Technology/i)).toBeInTheDocument();
    expect(screen.getByText(/Kafr El-Sheikh University/i)).toBeInTheDocument();

    // Open Command Palette via keyboard shortcut
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByPlaceholderText(/jump to a system/i)).toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Copy email in Contact finale
    await user.click(screen.getByRole('button', { name: /Copy email/i }));
    expect(writeText).toHaveBeenCalledWith('abdullahhussien200377@gmail.com');
    expect(screen.getByText(/Copied/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run tests/app-integration.test.tsx`
Expected: FAIL because `App.tsx` is still placeholder.

- [ ] **Step 3: Implement `TimelineSection.tsx`, `ContactSection.tsx`, and complete `src/App.tsx`**

- `TimelineSection.tsx`:
  - Vertical architectural timeline with a scroll-scrubbed GSAP progress line (`scaleY` from `0` to `1` on GPU transform — zero layout thrash!), crisp milestone plates for Adwat, Seazera, Uneeq Interns, iSchool, and Al-mentor.
  - Below timeline: dual clean plates for **Education & Honors** (B.Sc. AI Kafr El-Sheikh University, Microsoft LSA Best Head & Data Science Head, IBM DEPI Top 10 in Egypt, ECPC & Code-it) and **Certifications** (NVIDIA Transformer NLP, Stanford ML Specialization, ITI Summer AI, DataCamp Data Analyst Associate, Huawei AI).
- `ContactSection.tsx`:
  - Oversized Syne kinetic closing headline (`Let's build something real.`) with subtle ambient ember radial backdrop.
  - Magnetic **Copy email** button (`abdullahhussien200377@gmail.com`) morphing to `Copied` with `aria-live="polite"` announcement + direct `mailto:` action + GitHub, LinkedIn, and Resume PDF links.
  - Crisp `<footer>` with domain, stack credits, and `Press ⌘K anywhere` hint.
- `src/App.tsx`:
  - Initializes `registerMotionPlugins()` once.
  - Connects `Lenis` + `ScrollTrigger` sync (skipped under `prefersReducedMotion()`), tracks active section chapter (`hero` / `systems` / `lab` / `track` / `contact`) and scroll progress `0..1` for `ChapterRail`.
  - Global `keydown` listener for `⌘K` / `Ctrl+K` to toggle `CommandPalette`.
  - Smooth jump navigation helper (uses Lenis `scrollTo` when active, falls back to native `scrollIntoView`).
  - Renders skip-to-content link, `BootPreloader`, `CustomCursor`, `Navbar`, `ChapterRail`, `<main>` with all 5 acts, `CommandPalette`, and `CaseStudyDrawer`.

- [ ] **Step 4: Run full test suite & typecheck**

Run: `npm test; if ($LASTEXITCODE -eq 0) { npm run build }`
Expected: All test suites PASS, `tsc --noEmit` exits 0, `vite build` succeeds with clean chunk splitting (`three-vendor`, `motion-vendor`, `react-vendor`).

- [ ] **Step 5: Commit**

```powershell
git add src/sections/TimelineSection.tsx src/sections/ContactSection.tsx src/App.tsx tests/app-integration.test.tsx
git commit -m "feat: add timeline, credentials, contact finale, and full app composition"
```

---

### Task 9: Live Browser Visual & Motion QA, Polish Pass & Final Verification

**Files:**
- Modify: Any visual, responsive, WebGL shader, or animation timing refinements surfaced during live Chrome inspection.

**Interfaces:**
- Consumes: Production build in `dist/` served via `npm run preview`
- Produces: Visually verified desktop (`1440×900`) and mobile (`390×844`) portfolio with zero console/WebGL errors, buttery motion, and all automated checks green.

- [ ] **Step 1: Start local production preview server and verify in live Chrome browser**

Start `npm run preview -- --port 4173 --host 127.0.0.1` as a background daemon, then inspect via the `browser` subagent across:
1. **Desktop `1440×900`**:
   - Confirm zero console errors, zero WebGL shader compilation errors, zero broken network requests (fonts, favicon, resume.pdf).
   - Inspect Hero WebGL shader render, typography hierarchy, contrast, navbar alignment, and telemetry strip.
   - Click scenarios in **AdwatGatewaySim**, run **LlmCouncilSim** deliberation, step through all 4 stages + drag the 3D room in **FitOutPipelineSim**, switch tabs & EN/AR in **GoCareSuiteSim**, drag **SeazeraSplitLens**, test **MoreWorkSection** filter reflow, open **CaseStudyDrawer**, open **CommandPalette (`⌘K`)**, and test **Copy email** in **ContactSection**.
2. **Mobile `390×844`**:
   - Confirm zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`), readable typography, touch-usable simulators, and clean stacked layout.

- [ ] **Step 2: Apply any visual, contrast, spacing, or motion polish fixes**

Batch every visual or interaction refinement identified from the browser screenshots/checks in one clean edit pass, then re-verify in the live browser!

- [ ] **Step 3: Stop preview daemon and run final verification gates**

Run: `npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }; if ($LASTEXITCODE -eq 0) { npm run build }`
Expected: Zero TypeScript errors, 100% passing Vitest tests, clean production `dist/` with `dist/CNAME` and `dist/resume.pdf`.

- [ ] **Step 4: Final polish commit (if fixes were made)**

```powershell
git status -s
git add -A
git commit -m "polish: refine visual hierarchy, motion timing, and mobile layout from browser QA"
```
