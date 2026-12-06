# Abdullah Hussien — Kinetic Systems Portfolio Design Specification

**Date:** 2026-12-06
**Owner:** Abdullah Hussien (`Abdullah-dev2`)
**Domain & Hosting:** `https://abdullahhussien.me` via GitHub Pages (pure static build)
**Positioning:** AI Systems & Full-Stack Engineer (English only)

---

## 1. Purpose & Positioning

This portfolio replaces an outdated 2025 student HTML resume with a production-grade **Kinetic Systems Monograph** engineered to win senior-caliber AI Systems and Full-Stack Engineering roles. Rather than generic static project cards or cloned 3D planet templates, the site pairs Awwwards-tier motion craft with **five live, playable interactive simulators** modeled directly on Abdullah Hussien's actual 2025–2026 GitHub engineering commits across **Adwat Information Technology**, **Seazera**, and public open-source repositories.

### Verified Profile & Contact Facts
- **Display Name:** Abdullah Hussien
- **Role Headline:** AI Systems & Full-Stack Engineer
- **Current Organization:** Adwat Information Technology (Jun 2026 – Present; configurable in `src/data/portfolio.ts`)
- **Location:** Egypt (B.Sc. Artificial Intelligence, Kafr El-Sheikh University, 2025)
- **Email:** `abdullahhussien200377@gmail.com`
- **GitHub:** `https://github.com/Abdullah-dev2`
- **LinkedIn:** `https://www.linkedin.com/in/abdullah-hussein-0a7334258/`
- **Live Domain:** `https://abdullahhussien.me` (`public/CNAME` = `abdullahhussien.me`)
- **Resume Download:** `public/resume.pdf` — generated on day one as a clean, valid 1-page ATS PDF from Abdullah's verified profile facts so the button never 404s; Abdullah can overwrite `public/resume.pdf` anytime with his own PDF.
- **Confidentiality Rule:** Named architecture and impact case studies are approved for Adwat, GoCare, Wizlly, NEO, Nayara Abaya, and Seazera. No dead links to private GitHub repositories are rendered; private systems display an explicit `PRIVATE PRODUCTION SYSTEM` badge, while public repos (`AniBot`, `Medical-Chatbot`, `YOLO_MODEL`) link directly to GitHub and live demos (e.g., Hugging Face Spaces).

---

## 2. Visual Identity & Art Direction ("Precision AI Foundry")

### 2.1 Color System
Anti-slop dark hardware/telemetry palette — strictly zero generic purple-cyan AI gradients:

| Token | Hex / Value | Role |
|---|---|---|
| `--bg-void` | `#07080A` | Primary obsidian canvas |
| `--bg-plate` | `#0E1014` | Elevated module plate |
| `--bg-steel` | `#161920` | Interactive control & hover plate |
| `--border-hairline` | `rgba(244, 240, 232, 0.09)` | Crisp 1px architectural seam |
| `--border-active` | `rgba(255, 92, 26, 0.45)` | Active/focused hardware rim |
| `--ink-primary` | `#F4F0E8` | Warm bone primary copy (WCAG AAA on obsidian) |
| `--ink-secondary` | `#9CA1AC` | Ash slate secondary prose (WCAG AA+ on obsidian/plate) |
| `--ink-muted` | `#666B76` | Coordinates, captions, hairline labels |
| `--accent-signal` | `#FF5C1A` | Signal vermilion primary accent & CTAs |
| `--accent-telemetry` | `#C8FF3D` | Acid lime strictly reserved for live status pulses, latency, cost ticks, accuracy checkmarks |

Surface finish includes a fixed non-interactive 3% SVG film-grain overlay and CSS radial spotlight borders tracked by pointer coordinates on desktop cards.

### 2.2 Typography
Loaded cleanly via Google Fonts with `display=swap` and fallbacks:
- **Display Headlines:** `Syne` (700, 800) with tight tracking (`-0.03em`)
- **Editorial Contrast Accents:** `Instrument Serif` (italic, 400) used selectively on 1–2 focal words per headline (e.g., *production*, *reasoning*)
- **Body & UI Copy:** `DM Sans` (400, 500, 700)
- **Telemetry, Specs & Code:** `JetBrains Mono` (400, 500, 600) with `font-variant-numeric: tabular-nums` so animated counters, latencies, and USD credit tickers never jitter horizontally

### 2.3 Motion Choreography & Interactive Chrome
1. **Boot Preloader (`BootPreloader.tsx`):** ~0.8s tabular `00 → 100` counter with an SVG geometric trace that parts via GSAP clip-path curtain into the Hero. Cached in `sessionStorage` so repeat loads skip instantly; bypassed automatically under `prefers-reduced-motion`.
2. **Continuous Reactive WebGL Hero (`HeroShaderCanvas.tsx`):** Custom `Three.js` vertex/fragment GLSL simplex-noise undulating topological mesh rendered in obsidian with molten vermilion Fresnel rim lighting. Responds smoothly to pointer velocity (damped spring interpolation) and shifts pitch/energy with hero scroll progress.
3. **Inertial Smooth Scroll (`Lenis` + `GSAP ScrollTrigger`):** Synced via GSAP's ticker (`gsap.ticker.add`) so pinned chapters, scrub reveals, and timeline spine drawing stay locked to frame cadence without scroll jitter.
4. **Kinetic Typography (`GSAP SplitText` + `ScrambleText`):** Masked line-by-line headline entrances on scroll; subtle monospace glyph decode on coordinate tags and interactive labels.
5. **Contextual Magnetic Cursor (`CustomCursor.tsx`):** Rendered strictly on `@media (pointer: fine)` desktop viewports. Minimal dot at rest; expands magnetically into labeled pill badges (`EXPLORE`, `RUN COUNCIL`, `DRAG 3D`, `DRAG LENS`, `COPY EMAIL`, `INSPECT`) via `data-cursor` attributes.
6. **Right-Edge Telemetry Rail (`ChapterRail.tsx`):** Minimal vertical scroll-progress indicator (`01 HERO` → `02 SYSTEMS` → `03 LAB` → `04 TRACK` → `05 CONTACT`) with active chapter highlight and click-to-jump.
7. **Zero-Asset Web Audio Synth (`src/lib/audio.ts`):** Muted by default. One-click toggle in the top bar unlocks synthesized Web Audio mechanical detents (hover ticks, simulator triggers, council stage chimes, copy confirmation) with zero external audio downloads.
8. **Global Command Palette (`CommandPalette.tsx`):** Triggered via `⌘K` / `Ctrl+K` or top-bar pill. Supports fuzzy filtering across all chapters, all 4 flagship simulators (jumps + auto-runs), open-source demos, copy email, resume download, and sound toggle.

---

## 3. Page Architecture & Interactive Simulator Specifications

The site flows vertically through 5 choreographed acts:

### Act `01 / HERO` (`HeroSection.tsx`)
- **Top Floating Navbar (`Navbar.tsx`):** Monogram + `Abdullah Hussien` + live lime status dot (`OPEN TO IMPACT`), section jump links, `⌘K` button, `Sound` toggle, and primary `Resume ↓` button.
- **Main Stage:** Full-viewport `HeroShaderCanvas` background behind asymmetric display typography, concise positioning copy, and dual magnetic CTAs (`Explore Systems ↓`, `Command Palette ⌘K`).
- **Telemetry Strip (4 animated tabular counters):**
  - `450+` Commits Shipped (2025–2026)
  - `9+` Production AI & Full-Stack Systems
  - `<200ms` Recommendation API p95
  - `Top 10` IBM DEPI Egypt · B.Sc. AI
- **Velocity-Reactive Tech Marquee:** Horizontal ticker whose scroll speed and direction subtly respond to Lenis scroll velocity (`FASTAPI · LANGGRAPH · PYTORCH · REACT 19 · POSTGRESQL · DOCKER · THREE.JS · CHROMADB · PINECONE · BLENDER BPY · TAILWIND V4 · LANGSMITH`).

### Act `02 / FEATURED SYSTEMS` (`SystemsSection.tsx`)
Four expansive split-stage case studies. Each pairs a **live playable simulator** with architectural highlights grounded in Abdullah's real commits, stack tags, and an **"Inspect Architecture →"** trigger opening `CaseStudyDrawer.tsx` (animated slide-over dossier detailing Problem, Architecture, Key Engineering Commits, and Outcomes).

1. **01 · Adwat AI Platform** (`AdwatGatewaySim.tsx`)
   - *Role & Context:* Unified Enterprise AI Gateway & Multi-Product Workspace (Adwat Information Technology).
   - *Interactive Simulator:* Interactive animated SVG topology (`Client Workspace → Nginx / Strict CSP → FastAPI Async Gateway → [Postgres 16 | Redis | GoCare External Prober] → Real USD Credit Meter`). Three clickable live scenario buttons (`Chat Workspace`, `GoCare External Probe`, `Admin Security Audit`) fire glowing SVG packet pulses along the exact route, update node statuses, append a real-style security/audit log line, and tick the real USD provider-cost counter.
   - *Verified Engineering Highlights:* Unified ChatGPT-style history across AI products, exact USD provider-cost credit metering, external service onboarding & health probing, bilingual EN/AR editorial frontend (`React 19`, `TanStack`, `Tailwind v4`), Nginx forwarded-IP trust & strict CSP, refresh-token revocation, encrypted backups, and E2E tests.

2. **02 · Multi-Model & Persona LLM Council** (`LlmCouncilSim.tsx`)
   - *Role & Context:* Multi-Agent Deliberation & Anonymous Cross-Review System (Adwat).
   - *Interactive Simulator:* Playable semi-circular **Boardroom Council Table** featuring 3 anonymized model seats, a dedicated **Devil's Advocate**, and a **Neutral Chairman**. Visitors choose between 2 realistic executive prompts and click **Run Deliberation** to trigger a 3-stage GSAP sequence:
     - *Stage 1 (Independent Positions):* Seats light up with independent stance pills (`SUPPORT`, `CONDITIONAL`, `OPPOSE`) and live LangSmith-style token & cost telemetry.
     - *Stage 2 (Anonymous Cross-Review):* SVG critique arcs fire between seats; Devil's Advocate raises an unresolved risk objection.
     - *Stage 3 (Executive Verdict):* Neutral Chairman card animates open with Consensus, Disagreements, and Action Items + total run cost/latency summary.
   - *Verified Engineering Highlights:* Company-persona meetings and multi-model judging over whole PDFs, anonymous peer review, Devil's Advocate opposition guarantee, LangSmith run tracing per stage/model with fallback tracking, prompt caching, non-root Docker CI, and a 110 kB frontend bundle budget.

3. **03 · AI Fit-Out Pipeline** (`FitOutPipelineSim.tsx` + `FitOut3DRoomCanvas.tsx`)
   - *Role & Context:* Generative Architecture Spec → 3D Blender & IFC BIM Pipeline (Adwat).
   - *Interactive Simulator:* Four-stage interactive controller (`01 Brief` → `02 AI Spec JSON` → `03 3D .blend / IFC` → `04 Accuracy Check`) paired with a **real orbit-draggable Three.js 3D architectural meeting room**. Switching stages smoothly transitions the 3D scene from architectural wireframe footprint → extruded solid walls, conference table, seating, and lighting → BIM elevation/dimension callouts + live Quantity Schedule & Spec Accuracy scorecard (`100% spatial spec match`).
   - *Verified Engineering Highlights:* Brief-to-JSON structured spec generation, procedural Blender (`bpy`) `.blend` 3D scene & multi-angle rendering, IFC BIM exports (floor plans, elevations, quantity schedules), automated spec-accuracy validation, and CI/CD test suite.

4. **04 · GoCare AI Suite** (`GoCareSuiteSim.tsx`)
   - *Role & Context:* Beauty E-Commerce LangGraph Agents + Sub-200ms ML Recommendation Engine (Adwat).
   - *Interactive Simulator:* Dual-mode interactive console:
     - *Mode A — Salon & Pricing Agents:* Trigger either the **Aftercare Query Engine** (single structured LLM call + contract post-processing output) or the **Saudi Beauty Pricing Agent** (concurrent Serper extraction + deduplicated competitor prices → Recommended SAR Price).
     - *Mode B — Sub-200ms Recommender:* Click any sample beauty catalog item + toggle `EN / AR` model to see live ranked **Cross-Sell / Upsell / Bundle** outputs, simulated `<200ms` latency gauge, and offline evaluation metrics (Hit Rate & NDCG).
   - *Verified Engineering Highlights:* Few-shot structured aftercare pipeline with contract enforcement, concurrent Saudi pricing extractor with deduplication, CSV-sourced cross-sell/upsell training CLIs, offline evaluators, snapshot pricing, and production FastAPI serving.

### Act `03 / LAB & OPEN SOURCE` (`MoreWorkSection.tsx`)
Filterable Bento Matrix (`All`, `AI & Agents`, `Computer Vision`, `Full-Stack`) with smooth `GSAP Flip` layout reflows:
- **Seazera — Aquaculture Disease Vision** *(Wide Featured Bento Card with `SeazeraSplitLens.tsx`)*: Interactive pointer/touch-draggable glowing vertical scanner revealing procedural **U-Net vs YOLOv8m-seg** Streptococcus pixel-segmentation mask overlays alongside **ResNet50** 6-class tilapia classification confidence bars (`PyTorch`, `TensorFlow/Keras`).
- **AniBot — AI Anime Recommendation Agent** *(Public)*: 3-node LangGraph workflow + FastAPI + OpenRouter + Jikan API + React/Tailwind + Docker. Live links to GitHub (`Abdullah-dev2/Anime-Recommendation-System`) and Hugging Face Spaces (`huggingface.co/spaces/Orsted0/Anime-recommender`).
- **Medical RAG Chatbot** *(Public)*: LangChain + Pinecone Vector DB + Sentence-Transformers + AI21 Labs + Flask + Docker. Direct GitHub link (`Abdullah-dev2/Medical-Chatbot`).
- **NEO — Arabic & Saudi Dialect LLM Evaluation** *(Adwat)*: `PyTorch` + `lm-evaluation-harness`, streamlined Absher evaluation benchmarks and PEFT adapter pipeline.
- **Wizlly — Brand & Sonic Identity Multi-Agent** *(Adwat)*: `FastAPI` + `LangGraph` + `DeepSeek`, cultural extraction and 5-stem sonic logo schema.
- **Nayara Abaya — Multi-Region DTC E-Commerce** *(Adwat)*: Full-stack TypeScript, Postgres, Redis, Docker, CMS and CSP hardening.
- **Hand Gesture Recognition (YOLO)** *(Published Study + Public Repo)*: Real-time YOLO gesture recognition achieving 95% accuracy (`Abdullah-dev2/YOLO_MODEL`).

### Act `04 / TRACK & CREDENTIALS` (`TimelineSection.tsx`)
- **Scroll-Drawn Architectural Spine:** Vertical SVG line animated by `GSAP ScrollTrigger` scrub as the user scrolls past career milestones:
  1. **AI Systems & Full-Stack Engineer — Adwat Information Technology** *(Jun 2026 – Present)*
  2. **Computer Vision & Deep Learning Lead — Seazera** *(2025)*
  3. **Data Science Intern — Uneeq Interns** *(Jun 2025)*
  4. **Coding Instructor — iSchool** *(Mar 2024 – 2025)*
  5. **AI Workshop Coordinator — Al-mentor** *(2023)*
- **Dual Credential Plates:**
  - *Education & Honors:* B.Sc. in Artificial Intelligence, Faculty of AI — Kafr El-Sheikh University (2025); Best Head & Data Science Head at Microsoft LSA; Top 10 in Egypt — IBM Digital Egypt Pioneers (DEPI); ECPC & Code-it Competitor.
  - *Certifications:* NVIDIA Deep Learning (Transformer-Based NLP), Stanford ML Specialization (Coursera), ITI Summer AI Training, DataCamp Data Analyst Associate, Huawei AI.

### Act `05 / CONTACT FINALE` (`ContactSection.tsx`)
- Oversized kinetic headline (`LET'S BUILD SOMETHING REAL.`) over a subtle radial ember field.
- Magnetic one-click **Copy Email** button (`abdullahhussien200377@gmail.com`) with tactile morph to `COPIED ✓` (plus fallback `mailto:` link).
- Direct external cards/links for **GitHub**, **LinkedIn**, and **Resume PDF**.
- Minimal telemetry footer (`ABDULLAH HUSSIEN · ABDULLAHHUSSIEN.ME · PRESS ⌘K ANYWHERE`).

---

## 4. Technical Architecture & File Boundaries

### 4.1 Stack
- **Build & UI:** React 19, TypeScript (strict mode), Vite 6, Tailwind CSS v4, `lucide-react`
- **Motion:** `gsap` (3.13+ core + `ScrollTrigger`, `SplitText`, `Flip`, `ScrambleTextPlugin`, `DrawSVGPlugin`), `@gsap/react`, `lenis`, `motion`
- **3D / WebGL:** Raw `three` + `@types/three` (isolated in lazy chunks; zero React-Three-Fiber reconciler overhead or React 19 peer dependency conflicts)
- **Testing:** `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`

### 4.2 Directory & Module Map
```text
d:\Portofolio\
├── .github/workflows/deploy.yml      # Static build & GitHub Pages deployment
├── public/
│   ├── CNAME                         # abdullahhussien.me
│   ├── favicon.svg                   # Geometric AH foundry mark
│   └── resume.pdf                    # Downloadable CV (user-replaceable)
├── src/
│   ├── main.tsx                      # Entry point & font/CSS imports
│   ├── App.tsx                       # Composes chrome, 5 acts, Lenis lifecycle, modal state
│   ├── index.css                     # Tailwind v4 + design tokens + grain + keyframes
│   ├── data/
│   │   └── portfolio.ts              # Single typed source of truth for all content & simulator presets
│   ├── lib/
│   │   ├── motion.ts                 # GSAP registration, Lenis sync, prefers-reduced-motion helper
│   │   ├── audio.ts                  # Pure Web Audio API tactile synth (muted by default)
│   │   └── webgl.ts                  # WebGL detection, DPR clamp, IntersectionObserver rAF loop
│   ├── components/
│   │   ├── ui/
│   │   │   ├── ErrorBoundary.tsx     # Isolates WebGL failures to graceful CSS/SVG fallbacks
│   │   │   ├── MagneticButton.tsx    # Pointer-attracted tactile CTA primitive
│   │   │   ├── SpotlightCard.tsx     # Pointer-tracked specular hairline border plate
│   │   │   └── ScrambleText.tsx      # Hover/mount monospace glyph decoder
│   │   ├── canvas/
│   │   │   ├── HeroShaderCanvas.tsx  # Lazy-loaded Three.js GLSL fluid topology hero
│   │   │   └── FitOut3DRoomCanvas.tsx# Lazy-loaded Three.js orbit-draggable 3D room morph
│   │   ├── simulators/
│   │   │   ├── AdwatGatewaySim.tsx   # Interactive SVG gateway flow + USD cost ticker
│   │   │   ├── LlmCouncilSim.tsx     # 3-stage playable multi-agent boardroom deliberation
│   │   │   ├── FitOutPipelineSim.tsx # 4-stage pipeline controller wrapping FitOut3DRoomCanvas
│   │   │   ├── GoCareSuiteSim.tsx    # Dual-mode Salon/Pricing Agent + Sub-200ms Recommender
│   │   │   └── SeazeraSplitLens.tsx  # Draggable segmentation scanner + ResNet50 probabilities
│   │   └── chrome/
│   │       ├── BootPreloader.tsx     # 0.8s session-cached telemetry curtain
│   │       ├── Navbar.tsx            # Glassmorphic top navigation + Sound/⌘K/Resume controls
│   │       ├── ChapterRail.tsx       # Right-edge scroll progress rail
│   │       ├── CustomCursor.tsx      # Desktop pointer-fine contextual reticle
│   │       ├── CommandPalette.tsx    # ⌘K / Ctrl+K global navigation & action launcher
│   │       └── CaseStudyDrawer.tsx   # Slide-over deep architectural dossier
│   └── sections/
│       ├── HeroSection.tsx
│       ├── SystemsSection.tsx
│       ├── MoreWorkSection.tsx
│       ├── TimelineSection.tsx
│       └── ContactSection.tsx
└── tests/                            # Vitest unit & interactive component tests
```

---

## 5. Resilience, Performance & Accessibility Guardrails

1. **Lazy WebGL Chunk Splitting:** `HeroShaderCanvas` and `FitOut3DRoomCanvas` are dynamically imported (`React.lazy` + `Suspense`) and separated via Vite `manualChunks` (`three` in its own chunk) so First Contentful Paint is never blocked by 3D initialization.
2. **GPU & Memory Hygiene:** Both WebGL canvases clamp `devicePixelRatio` to `Math.min(window.devicePixelRatio, 2)`, pause `requestAnimationFrame` automatically via `IntersectionObserver` when scrolled offscreen, listen for `webglcontextlost`, and explicitly `.dispose()` all geometries, materials, and renderers on unmount.
3. **Graceful WebGL Fallback:** Wrapped in `ErrorBoundary` + `canUseWebGL()` check; if WebGL is unavailable (headless browser without GPU, disabled hardware acceleration), the Hero renders a sculpted CSS/SVG radial grid and AI Fit-Out renders an interactive isometric SVG architectural wireframe so zero functionality is lost.
4. **Reduced Motion (`prefers-reduced-motion: reduce`):** Automatically skips the boot curtain, disables Lenis inertia and GSAP scroll-scrubbed kinetic splits, stops continuous shader animation (renders a single crisp static frame or CSS backdrop), and keeps all 5 simulators 100% click-interactive.
5. **Accessibility:** Semantic HTML landmarks (`<header>`, `<main>`, `<section>`, `<footer>`), skip-to-content link, keyboard-accessible Command Palette (`⌘K`, arrow keys, `Enter`, `Esc`), focus trapping and `Esc` close on `CaseStudyDrawer`, `aria-live="polite"` status updates on simulators and email copy confirmation, and WCAG AA contrast ratios across all text tiers.
6. **Mobile Responsiveness:** `CustomCursor` mounts only on `(pointer: fine)`. Simulators adapt cleanly to vertical stacking on `390px` viewports, with touch drag supported on `SeazeraSplitLens` and `FitOut3DRoomCanvas`.

---

## 6. Verification & Acceptance Criteria

Implementation is complete only when every gate passes with fresh evidence:
1. **Type & Build Gate:** `npm run typecheck` (`tsc --noEmit`) and `npm run build` succeed with zero TypeScript errors, zero Vite warnings, and verified `dist/CNAME` (`abdullahhussien.me`).
2. **Automated Test Suite (`Vitest`):** Passing unit & interaction tests verifying:
   - `portfolio.ts` data integrity (all public links valid, no placeholder URLs, zero dead private repo links)
   - `AdwatGatewaySim` scenario switching & USD cost updates
   - `LlmCouncilSim` 3-stage deliberation sequence & prompt switching
   - `FitOutPipelineSim` 4-stage transitions & spec accuracy readout
   - `GoCareSuiteSim` mode toggle, EN/AR switch, and recommendation updates
   - `SeazeraSplitLens` drag/keyboard range slider updates
   - `CommandPalette` open/filter/execute/close keyboard flow
   - `CaseStudyDrawer` open/close and content rendering
3. **Live Browser Visual & Runtime QA:** Serve the production build locally and inspect both desktop (`1440×900`) and mobile (`390×844`) viewports in Chrome DevTools — confirming zero console errors, zero uncaught WebGL errors, working interactive simulators, clean responsive layouts, and polished motion feel.
