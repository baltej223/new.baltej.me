import { PrototypeLife } from "@/lib/sim/engine";
import { RowHistory, drawHistory } from "@/lib/sim/renderer";
import type { PlateProgram } from "./types";

/**
 * Default plate for any project: a Game of Life run seeded from the project's
 * slug, shown as the history of its middle row. Deterministic, so a project
 * always weaves the same pattern; needs no per-project code.
 */
export function signaturePlate(seedText: string): PlateProgram {
  const COLS = 96;
  const ROWS = 32;
  const ROW = 16;
  const GEN_MS = 90;
  const seed = fnv1a(seedText);
  const life = new PrototypeLife(COLS, ROWS);
  const hist = new RowHistory(COLS, 400);
  let acc = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;

  const reset = () => {
    life.seedRandom(seed, 0.34);
    hist.clear();
    hist.push(life.ages(), ROW);
  };
  const step = () => {
    life.step();
    hist.push(life.ages(), ROW);
    // A torus this small can die out or freeze; restart the same seed, visibly from generation 0.
    if (life.population === 0 || life.generation > 2000) reset();
  };

  reset();
  for (let i = 0; i < 120; i++) step();

  return {
    resize(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
    },
    update(dt) {
      acc += dt;
      let dirty = false;
      while (acc >= GEN_MS) {
        acc -= GEN_MS;
        step();
        dirty = true;
      }
      return dirty;
    },
    settle() {},
    draw(ctx, t) {
      const rowPx = 4 * dpr;
      const visible = Math.max(1, Math.floor((h * dpr) / rowPx));
      void w;
      drawHistory(ctx, hist, Math.min(visible, 400), t.ramp);
    },
    caption() {
      return `B3/S23 seeded from “${seedText}” (0x${seed.toString(16).padStart(8, "0")}) · generation ${life.generation}`;
    },
  };
}

function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
