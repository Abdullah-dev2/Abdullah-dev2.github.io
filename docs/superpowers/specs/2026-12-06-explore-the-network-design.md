# Portfolio v7: "Explore the network" (design record)

Date: 2026-12-06. Abdullah's brief: v6 is correct but boring, "like a book". He wants the site
to be fun to use, rewarding to explore, and to hook HR and normal visitors fast. He loves the
neural network. v5's scroll journey looked great but felt too long. He handed over the how
("you're the leader, go ahead").

## Intent

Make the network the site's first screen and let visitors **play with it** instead of scroll
through it. Each interaction pays off in under 5 seconds. HR still gets name, role, résumé and
headline numbers without doing anything.

## Goals

- First screen is a full-width interactive stage, not a boxed card.
- Visitor-paced discovery: click a layer, and the same particles rebuild into a scene from the
  real work (v5's scenes, now on demand). Five scenes, any order, no long scroll.
- "Ask the network": a question bar that answers HR questions instantly with in-browser
  retrieval over the site's own facts. The question visibly fires through the network.
- A light discovery loop: layers you've opened stay lit, "3 / 5 explored", a small payoff at 5/5.
- Home gets shorter, not longer. The proof strip still peeks above the fold at 1440×900.

## Non-goals and anti-goals

- No passive scroll-jacking or pinned scroll journey (v5's failure).
- No LLM, backend or network calls for answers. No invented numbers, scores or quotes
  (v6 truth rule stands); the only displayed score is the cosine computed live.
- Never block HR: résumé stays in the top bar, and nothing has to be clicked to see who he is.
- No regression in accessibility: every interactive thing is a real button or input, keyboard
  reachable; reduced motion gets instant scene swaps; no-WebGL gets the SVG plus the same panels.

## Approaches considered

1. **Shortened scroll journey** (v5 with fewer, shorter chapters). Rejected: still passive, still
   scroll-gated, and Abdullah already found that shape too long.
2. **Interactive stage: click layers to morph + ask bar** (picked). Visitor sets the pace, the
   wow comes from the particles reacting to them, and the content is reachable in one click.
3. **Game-like "train the model" mini-game.** Rejected: fun once, friction for HR, and hides
   the actual work behind a mechanic.

## The design

### Stage (`#top`)
- Desktop: canvas fills the stage width; network sits on the right. Left column holds one
  panel that switches between three modes: **intro** (name, role, CTAs, ask bar), **scene**
  (layer title, two sentences, 1–2 numbers, related case studies, prev/next/back), and
  **answer** (answer text, links, live match score). Height leaves the proof strip peeking.
- Mobile: copy on top, canvas (WebGL now enabled with fewer particles) below, the panel under it.
- Layer dock: five real buttons (`01 Data` … `05 Production`) under the canvas, each with a
  visited dot; an "explored n / 5" counter. Arrow keys step layers, Esc returns to the network.
- Clicking a network column on the canvas opens that layer; clicking empty space bursts the
  particles (kept from v5).

### Scenes (from v5, on demand)
Data: bilingual product words. Embeddings: same words regroup into meaning clusters. Models:
SeaZera fish with detection box and U-Net mask. Evaluation: bars to scale (LLM cost, tests).
Production: request packets through a service ring. Copy comes from the v5 chapters with "a
client" replaced by "GoCare". v5's "tilapia 0.94" label is dropped (invented confidence).

### Ask the network
- `src/data/answers.ts`: ~15 Q&A entries built only from `src/data/*` facts, each with
  phrasings for retrieval, links and an optional layer to open.
- Retrieval: the existing TF-IDF `rank()` over the phrasings; below a threshold, show a polite
  "not sure" with suggestion chips. Caption: retrieval over this site's facts, runs in your
  browser, no LLM.
- Typing pings the input layer; submitting fires a pulse left to right, then the answer shows.

### Engine
One WebGL1 engine merging v6 (low-power, governor, visibility pause, cached rect, label
positions) and v5 (scene morphs, flow scene, DOM labels pinned to scene anchors, click burst).
API: `setScene(k)`, `setFocus(l)`, `fire()`, `ping()`, `celebrate()`, `getLabelPositions()`.

### Rest of home
Proof strip, Work, Labs, About and Contact stay. Layer selection no longer jumps to Work;
the scene panel offers "See projects in this layer" which applies the Work filter.

## Left to the builder
Exact sizes, timing curves, particle counts per device, copy polish within the truth rule.
