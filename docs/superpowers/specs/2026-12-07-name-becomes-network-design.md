# Your name becomes the network (home v8)

Supersedes `2026-12-06-explore-the-network-design.md` (the v7 interactive stage).

## Why

The owner's feedback on v7: the look did not land. They want a page that
hooks anyone in the first seconds, is fast enough that a recruiter does not
get bored, and is still fun for a casual visitor. They love the particle
network and want to keep it.

v5's scroll journey was too long. v7 put too much on the first screen: an ask
bar, a dock, a HUD, labels, a panel and a serif face that read as "a book".

## The idea

1. **The hook is the name.** The particles draw the name from the first
   frame: a cloud condenses into huge letters (Bricolage Grotesque 800),
   sampled from the real font at the same pixels as the DOM `h1`. The DOM text
   stays in the page but transparent (search, screen readers, copy, and the
   measurements the particles use); it shows only without JS, if the engine
   fails, or if the particles take longer than 4 s. The pointer
   scatters the letters; they spring back. (Owner feedback: text first, then
   particles, felt wrong.)
2. **Recruiters get everything without scrolling:** availability, role, value
   line, View résumé, Email me, copy email, Ask me anything, and four proof
   numbers (`#impact`, from `HEADLINE`).
3. **Scroll turns the name into the network.** `#top` is pinned (sticky) for
   one extra screen of scroll. Progress `--p` cross-fades the hero copy into
   the network copy while the engine's `setMorph()` flies each point from its
   letter to its place in the network, left to right, through the cloud.
4. **The network is explorable.** "Data in. Measured answers out." and the five
   layers as a list (chips on phones). A layer opens its scene with a short
   story card (title, one paragraph, big stats from `SCENE_COPY`).
5. **Click to go on.** A click on the particles scatters them from the click
   point, then they form whatever is next while the text changes with them:
   the name flies into the network; the network steps through the layers;
   after the last layer it returns to the whole network. A click on a column
   opens that layer. Clicks on reading text only scatter.
6. **Ask about me** moves to a small dialog (hero button, and a floating pill
   once the pinned screen has scrolled away). Retrieval is unchanged: TF-IDF
   over this site's facts, in the browser, no LLM.

## Goals, non-goals, anti-goals

- Goal: hook in under 3 seconds; recruiter facts with zero interaction.
- Goal: one memorable trick (the name is particles) instead of many widgets.
- Anti-goal: a long scroll journey; more than about one extra screen.
- Goal (owner): the particles always show, on every machine that runs JS.
- Below the hero (review pass): Work shows four featured systems as wide
  rows with two headline results each, and the rest as a short list; About
  shows skills as plain lines; section eyebrows match the hero's. The Proof
  Labs section is gone (owner request); the page is hero, Work, About,
  Contact.
- Anti-goal: invented numbers. Every figure still comes from `src/data/*`.
  The particle count in the hint is read from the engine at run time.

## How

- Engine (`latentField.ts`): `name()` measures the DOM lines (rect, computed
  font, letter spacing); the engine draws them into an offscreen canvas,
  samples inked pixels and inverse-projects them onto z = 0. A per-point
  `named` weight mixes in the name colour in the shader. `setMorph(0..1)`
  eases towards the scroll value. The name is square to the camera until
  formed. `relayout()` glides scenes up on phones when a panel opens.
  Transitions scatter the whole scene outwards, then converge (1.9 s).
- Mouse taps act on release and only for a click (no drag, no selection).
- Fonts: Latin-only `@font-face` for Bricolage, Instrument Sans and JetBrains
  Mono (`src/fonts.css`); Instrument Serif removed. CSS budget 10 KB of 12.
- `.js` is set by an inline head script, so the pinned layout applies before
  first paint. Without JS the hero and the network stack in normal flow with
  the SVG network.
- Reduced motion: no scrubbed morph (snaps name ↔ network at the midpoint),
  no scatter, no CSS animation inside `#top`.
- Renderers (`fieldRenderer.ts`): WebGL point sprites by default, software
  WebGL accepted. Without WebGL the same shader maths runs on the CPU into a
  small float buffer (about 0.55 buffer px per CSS px on desktop, additive,
  one `putImageData` per frame) that the browser scales up: same name, same
  network, 60 fps and no long tasks in a headless check.
- Engine failure (or no JS): the DOM name shows (`data-name="dom"`); the
  network stage shows the SVG network.
- Phones: small names get fuller, brighter points so the letters read as
  shapes, not static.

## Left to the builder

- Fine-tuning point size, scatter strength and pin length by eye.
