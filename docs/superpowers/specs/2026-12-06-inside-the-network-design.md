# Portfolio v5 — "Inside the network" (design record)

Date: 2026-12-06 · Picked by Abdullah: concept 1, build in full.

## Intent

v4 stacked every detail at full depth (~950 words, ~5,300px desktop) and felt like a
long document. Abdullah wants a site a normal visitor finds jaw-dropping ("how did he
build that?") while a recruiter learns who he is without getting bored. The neuron
network hero stays.

## Concept

The hero network is the opening frame of a scroll journey. The particle canvas stays
pinned while the visitor scrolls through one chapter per network layer. At each stop
the same particles rebuild into something real from Abdullah's work, with one short
headline, two sentences and one or two numbers.

| Stage | Particles become | Story | Numbers |
|---|---|---|---|
| 0 Hero | the five-layer network | who I am | — |
| 1 Data | Arabic + English product words scattered in 3D | inputs are bilingual and messy | AR + EN |
| 2 Embeddings | the same words regroup into meaning clusters ("serum" + "سيروم" together) over a vector-space grid | search by meaning, not keywords | 37× faster warm retrains |
| 3 Models | SeaZera fish with YOLO box and U-Net lesion mask | right model per job | 93.6% mAP@0.5 · 0.858 Dice |
| 4 Evaluation | bars to scale: LLM cost council vs one model; tests 479 vs ~2,000 | measured before it ships | 4.1× lower cost · ~2,000 tests |
| 5 Production | request packets flowing into a service ring and out | it ships | 50× faster p50 · 214 req/s |
| 6 Outro | back to the network | that's the loop | — |

Then a dense, skimmable **"Abdullah in 60 seconds"** section (numbers, experience
timeline with education, other projects, skills, recognition, certifications) and
"Let's talk". A **60-second version** link in the top bar jumps straight there.

## Goals

- One big idea, executed well; each chapter readable in ~5 seconds.
- Every claim comes from the existing data/résumé; visuals marked illustrative.
- Recruiter path: top bar link to the 60-second summary at any time.
- Works without WebGL (text only), under reduced motion (static frame per chapter),
  on phones (fewer particles, visual on top, text card below).

## Non-goals / anti-goals

- No 3D library, no animation library, no server, no in-browser LLM.
- No click-to-start gate, no scroll hijacking, no snap scrolling.
- Not a generic template: no bento, no card walls, no nav menu.
- No use of Abdullah's photo in the effect.

## Approaches considered

1. **Inside the network** (picked) — scroll journey with particle morphs.
2. Ask the network — in-browser embedding search; 30–35 MB English-only model and
   novelty risk. Possible later add-on.
3. Neural desktop — OS-style portfolio; common genre, weak on phones, HR gets lost.

## How (builder's calls)

- Engine: extend the existing raw WebGL1 point engine. Shapes are precomputed target
  arrays (`src/lib/scenes.ts`); text and the fish are sampled from an offscreen 2D canvas.
  Scroll sets a continuous stage; particles morph between neighbouring shapes with
  per-particle stagger, a scatter arc and a small camera push, then spring physics
  settle them. Colours and sizes blend in the shader. Network pulses and hover focus
  apply only while the network shape is showing.
- Layout: one sticky full-viewport canvas spans hero + chapters; chapter text scrolls
  over it (left column on desktop, bottom card on phones).
- Labels: DOM labels anchored to shape points, projected each frame.
- Non-hero shapes are built lazily after the intro so the first paint stays fast.
- Content: removes the long Experience/Projects/Credentials sections and the SeaZera
  SVG lens; their facts move into chapters and the 60-second summary.
