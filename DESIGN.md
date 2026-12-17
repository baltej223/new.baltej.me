# DESIGN.md: visual system

Direction: **"Loom"**. The page treats computation as a woven record. A live
Game of Life field is the loom; one of its rows, recorded every generation,
becomes the "cloth" (a space-time diagram). The weaving reference is
**structural only**: there are no textile textures or motifs. The identity is
industrial, modernist and computational.

All values below live in `app/globals.css` (tokens) and
`app/page.module.css` (layout). Change tokens, not one-off values.

## Grid
- 24 columns: `.grid` with `--margin: clamp(1rem, 2.4vw, 2.5rem)` and
  `--gutter: clamp(0.5rem, 1.1vw, 1.25rem)`.
- The site-wide split is **words on cols 1–9 and machines on cols 11–24**. The hero
  and every featured project use it, which keeps the whole page in one rhythm.
- Lower sections use cols 1–4 for the label and cols 12+ for the content.
- Below 960 px everything stacks to full width.

## Type
- **Archivo**, a variable font with a width axis (`wdth` 62–125), is used for
  everything that isn't data. Width carries hierarchy:
  - Name: 750 weight, `wdth` 125, up to 6rem, line-height 0.88, tracking −0.03em.
  - Section display ("Work"): `wdth` 125, up to 4.25rem.
  - Project names: 700, `wdth` 118. Body: 400, `wdth` 96–100.
- **Fragment Mono** is used only for data: telemetry, dates, captions, measured
  results, the hex dump. It is never used as a "technical" costume.
- `<Focus>` phrases are 650 weight, `wdth` 112, in `--signal-text`.
- Use no italics: the face is loaded without them, and a browser-synthesised italic looks wrong.

## Colour
Each palette defines: `--ground`, `--field-ground`, `--ink`, `--ink-2`,
`--ink-3`, `--rule`, `--rule-strong`, `--age-1…--age-7`, `--select` and
`--signal-text`.

| Palette | Idea | Ground | Age ramp |
|---|---|---|---|
| **cooling** (default) | newborn hot, settles to ink | #e4e4df | #ff4415 → greys → #0f1115 |
| paper | white page, hot newborns cooling through slate blues | #ffffff | #ff3b0a → #9aa3b5 → #0e1220 |
| dye | natural dyes: madder, turmeric, overdyed green, indigo | #ebe7de | #b3261e → #d6a21f → #1b2643 |
| graphite | vermilion through browns to black | #e5e5e0 | #ff4a1c → #141414 |
| night | dark ground, bright dye ramp | #121110 | #e8443a → #3d5591 |

- The age ramp has 7 fixed buckets (1, 2, 3, 4–7, 8–15, 16–63, 64+), always shown
  with a key in the hero.
- `--signal-text` is the text-safe version of the hot colour. Use it for coloured
  text and hover states, never `--age-1`, which fails contrast as text.
- The focus ring is 2px `--ink`.

## Components
- **Hero field** (`components/emergence`): a live Game of Life behind the hero
  at 12 px per cell. It is masked to be faint (14%) under the text, full strength on the
  open right side (cells drawn with a 30% gap, so the colours stay true but the field stays light), and faded out at the top and bottom, so it merges with the
  page. A mono legend sits bottom-right: a note, the age key, telemetry
  (configured values lighter than measured ones) and text-button controls.
- **Plates** (`components/plates`): a canvas on `--field-ground`, then a hairline,
  a mono title ("Illustration: …") and a live caption. They sit on cols 15–24
  beside the text (cols 1–12). Default ratio 16:9; 4:3 below 600px.
- **Form** (`/contact`): numbered mono labels ("01 Your name"), large Archivo
  inputs with only a bottom hairline (no boxes). Focus is a 2px ink rule; an
  error is a signal-colour rule plus a mono message. Submit is a square ink block
  that inverts on hover. After sending, a mono receipt shows From, Length and Time.
- **Footer**: a top rule in ink. A display-size "Write to me →" (wdth 125) whose
  underline draws in on hover. Three mono-headed link columns. A full-bleed
  wordmark of the name in cells (static until Run). A mono base line.
- **Index rows**: name in 600 weight plus the description in `--ink-2`, with mono
  metadata right-aligned and 1px `--rule` separators. Group headings sit on a
  1px `--ink` rule.
- **Portrait**: a mat in `--field-ground`, a 1px `--rule-strong` border and 1px
  ink crop marks just outside the corners. The photo is greyscale and fades to
  colour on hover.
- **Teentaal**: 16 square beats in 4 divisions with a spacer between them. Sam is
  `--age-1`, tali is ink, khali is an outlined square and the other beats use
  `--age-4`. The Bhatkhande marks X 2 0 3 sit above; the bols sit below and are
  hidden on phones.
- The page uses no cards, pills, shadows, gradients, glass, icon sets or emoji.

## Motion
- Continuous motion belongs to computation only: the hero background and the plates.
  Interface motion is small and functional:
  - colour and underline transitions at 160ms with `--ease-out`
    (`cubic-bezier(0.23, 1, 0.32, 1)`);
  - the portrait's colour fade (380ms in, 520ms out);
  - a 2px lift on the palette-swatch hover.
- There are no scroll-triggered reveals, no entrance animations and no parallax.
- `prefers-reduced-motion`: the simulations start paused or settled, and CSS
  transitions are effectively disabled.
