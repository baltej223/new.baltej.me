# AGENTS.md: new.baltej.me

Handoff notes for any agent working on this repo. Read this file first, then
`PRODUCT.md` (facts about Baltej and the product) and `DESIGN.md` (the visual
system). `CLAUDE.md` holds the owner's standing rules; they override anything here.

## 1. Hard boundaries

- Work **only** inside `~/Desktop/files/new.baltej.me/`.
- `~/Desktop/files/baltej.me/` is the owner's old, hand-written site. It is
  **read-only**: a source of facts (projects, dates, links), never of design or code.
  Never edit it, install into it, or build it.
- **No deploys, and no pushing to a remote without asking.** The remote `origin` =
  `git@github.com:baltej223/new.baltej.me.git` is configured, but nothing has
  been pushed. The owner has not yet chosen whether the branch stays `master`
  or becomes `main`.
- Never invent facts: achievements, metrics, dates, links. Unknowns stay as
  clearly marked placeholders, and you ask the owner about them.
- Do not commit `.agents/`, `.claude/`, `skills-lock.json` or `prompt.md`
  (local tooling and the original brief; left untracked on purpose).

## 2. Commands

```sh
npm install
npm run dev          # next dev (the previous session used: npx next dev -p 3217)
npm run build        # static export → out/
npm run typecheck    # tsc --noEmit (strict, noUncheckedIndexedAccess)
```

The stack is Next.js 16.5 (App Router, `output: "export"`), React 19.3,
TypeScript 7 and plain CSS (global tokens plus CSS modules). There is no
Tailwind and no UI library, and the dependency list should stay this short.
The Next.js block at the bottom of this file is auto-managed by `next dev`;
leave it in place.

## 3. Where things live

```
app/
  layout.tsx          fonts (Archivo with width axis, Fragment Mono), palette boot script
  globals.css         ALL design tokens + 4 palettes (cooling default, dye, graphite, night)
  page.tsx            the single page: hero, Work, Experience, Writing, About, Contact
  page.module.css     page layout on the 24-column grid
content/site.ts       ALL factual content (projects, recognition, experience, links)
components/
  emergence/          hero artwork: live Game of Life field + row-history "record"
  plates/Plate.tsx    host for project illustrations (sizing, DPR, visibility, reduced motion)
  Rich.tsx            renders <Focus>…</Focus> emphasis in content strings
  PaletteSwitch.tsx   top-right palette cycler (persists in localStorage)
lib/
  sim/engine.ts       PROTOTYPE TypeScript Life engine (B3/S23, torus, ages) → to be replaced by Rust/WASM
  sim/renderer.ts     canvas drawing for field + history (no sim logic)
  sim/palette.ts      age buckets + reading ramp colours from CSS tokens
  plates/*.ts         one file per illustration program (pure logic + draw)
  palette-boot.ts     pre-paint script that applies the saved palette
public/images/        baltej.webp / baltej.jpg (portrait, metadata stripped)
PRODUCT.md            verified facts, resolved questions, principles
DESIGN.md             visual system reference
.impeccable/surfaces/ design direction contract (Impeccable skill)
```

## 4. Everyday tasks

### Add or edit a project
Edit only `content/site.ts`. A project is data:

```ts
{
  slug: "my-project",
  name: "My project",
  line: "One-line description for the hero index",
  lang: "Go",
  date: "Jan 2027",
  summary: "A <Focus>key phrase</Focus> and the rest of the description.",
  measured: "Optional, real, verified numbers only.",
  links: [{ label: "Source", href: "https://github.com/baltej223/…" }],
  featured: true,   // optional: large layout with a plate. Omit → compact "Also" list
  plate: { kind: "gossip", title: "Illustration: …", ratio: "16 / 9" }, // optional
}
```

- `featured` with no `plate` automatically gets a **signature plate**: a Game of
  Life run seeded from the slug. New projects need no custom animation.
- The hero index shows the first 6 non-placeholder projects in array order.
- `<Focus>` marks emphasised phrases (bold, wider, signal colour). Use 2–3 per
  project at most. The owner chose DukeDB's two: "distributed key-value
  database" and "gossip protocol". The owner asked that opencl-rs, duke-client
  and Mirage have **no** Focus phrases.

### Add a custom plate (only if the owner asks)
1. Write `lib/plates/<name>.ts` exporting a factory that returns a `PlateProgram`
   (`lib/plates/types.ts`): `resize`, `update(dt) → dirty`, `draw`, `caption`, `settle`.
2. Register it in `PROGRAMS` in `components/plates/Plate.tsx`.
3. Add the kind to the `plate.kind` union in `content/site.ts`.
4. Use the existing grammar: square cells, the age ramp (`BUCKET_LUT` and
   `theme.ramp.steps`), and a caption computed from live state. Pre-warm with
   real computed steps so the plate is never empty on first view. Label it
   "Illustration: …" and mark synthetic data as synthetic.

## 5. Invariants (do not break)

- **Truthful computation.** Life is exactly B3/S23, synchronous, double-buffered,
  on a torus. Cell colour = cell age (newborn 1, survivors +1, dead 0) in fixed
  buckets (1, 2, 3, 4–7, 8–15, 16–63, 64+). Every telemetry or caption value is
  read from runtime state. Plates are labelled illustrations, never presented
  as measurements of the real projects.
- **Rendering is separate from simulation.** Engines never touch the DOM.
- **Accessibility and performance.** All animations pause when off-screen or the tab
  is hidden. `prefers-reduced-motion` gives a static, settled frame. The hero
  has Pause/Step/Reseed buttons. Text contrast is ≥ 4.5:1 in every palette
  (`--ink-3` and the per-palette `--signal-text` were tuned for this).
- **Colours come from tokens.** Canvases read `--age-1..7`, `--field-ground` and
  others from CSS, so a new palette means adding one `:root[data-palette=…]`
  block in `globals.css` (plus an entry in `PaletteSwitch.tsx`).
- **No ornament.** The design avoids cards, pills, shadows, gradients and icons;
  hairline rules and alignment do the work. See `DESIGN.md`.

## 6. Owner's decisions and preferences (from the design sessions)

- **Framing:** do not brand Baltej a "systems engineer" (it reads as a senior
  role). He is a CS undergraduate who learns by building things from scratch.
- **Hero:** the owner approved it as is: name, intro, index of work and
  awards on the left (cols 1–9); the live field, telemetry and row history on
  the right (cols 11–24). Do not restructure it.
- **Palettes:** "Cooling" is the default (newborn cells hot vermilion, cooling
  to ink). Dye, Graphite and Night are available through the top-right switch.
- **Plates:** keep the four custom animations: DukeDB (push gossip),
  HTTP server in C (hex dump parsed byte by byte), Multiple linear regression
  (OLS refit), and Mirage AR Showdown (pods autoscaling across 5 nodes). opencl-rs
  is *not* featured and has no animation. The owner explicitly removed one.
- **About:** the text is the owner's own words; do not rewrite it. The teentaal
  figure is approved. The portrait uses the wider crop and is greyscale with a
  hover fade to natural colour. Its frame is a mat, a hairline border and crop marks.
- **Nav:** Work · Writing · About · Contact · Résumé · GitHub on the left,
  palette switch on the right. The résumé is linked externally at
  `https://baltej.me/resume.pdf` (the PDF contains a phone number, so it is
  not hosted here, and no phone number appears on the site).
- Writing lives at `posts.baltej.me` (external; never modify it).

## 7. Status and next steps

Done: Phase 1 (direction: "Loom"), Phase 2 (visual prototype) and most of the
content and creative passes. Commit history tells the story.

Next, in the order of the original brief (`prompt.md`):
1. **Phase 3: Rust/WASM engine.** Replace `lib/sim/engine.ts` with a Rust crate
   (e.g. `engine/`) compiled to WASM and run in a Web Worker. Keep the same
   `LifeEngine` surface: `ages(): Uint16Array`, `step`, `setAlive`, `seedRandom`,
   `generation`, `population`. Write Rust tests for block, blinker and glider,
   and for age tracking. Make the build reproducible (document the toolchain;
   `wasm32-unknown-unknown` is installed, `wasm-pack` is not). Keep the site
   working if WASM fails, falling back to the TS engine or a static frame.
   Signature plates can use the same engine.
2. Optional, disclosed auto-reseed when the field dies or settles into
   oscillation. Never reseed silently.
3. A coarser grid on narrow screens (cells are ~3.7 px on phones, too small
   for touch drawing). Grid dims are shown in telemetry, so they stay truthful.
4. Phase 5 critique: 1280×720 fold (recognition rows slip below), Experience and
   Writing sections are still plain, SEO metadata/OG image, the remaining
   `<Focus>` density on other projects, and removing the `?palette=` URL param
   if the owner doesn't want it.

Open factual questions (ask the owner; never guess):
- `Predictor-for-Malaria-Cells` returns 404 publicly: private or renamed? It's a placeholder.
- Nivesh Assist: no link or stack yet (placeholder).
- opencl-rs date: the old site says Jul 2026, but the repo was created Jun 2026. The site shows "2026".
- Writing entries link to the posts.baltej.me root; specific post URLs are unknown.

## 8. Verifying visually

- `/home/baltej/.claude/skills/impeccable/scripts/impeccable shot <url> --viewport 1440x900,390x844 [--full] --out .impeccable/review/<name>`
  captures screenshots (`.impeccable/review/` is gitignored). Check desktop and
  phone every time.
- Caveat: those captures happen before late images finish loading, so the portrait
  may look blank. Verify images with a standalone page in
  `google-chrome --headless=new --virtual-time-budget=4000 --screenshot=…`.
  A very tall `--window-size` breaks the layout because the hero is sized to 100svh.
- Canvases only animate when on screen. Plates are pre-warmed, so full-page
  captures still show real content.

## 9. Git

- Small, descriptive commits. Run `npm run typecheck` and `npm run build`
  before committing.
- Commit or push only when the owner asks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
