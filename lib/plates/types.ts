import type { Ramp } from "@/lib/sim/palette";

/** Colours and fonts a plate may draw with, read from CSS tokens. */
export interface PlateTheme {
  ramp: Ramp;
  ink: string;
  ink3: string;
  rule: string;
  ground: string;
  mono: string;
}

/**
 * A plate is a small, self-contained illustration of a project's mechanism.
 * Logic + drawing only; the host component owns sizing, visibility and timing.
 */
export interface PlateProgram {
  resize(w: number, h: number, dpr: number): void;
  /** Advance by dt milliseconds. Returns true when a redraw is needed. */
  update(dt: number): boolean;
  draw(ctx: CanvasRenderingContext2D, theme: PlateTheme): void;
  caption(): string;
  /** Reach a representative resting state without animation (reduced motion). */
  settle(): void;
}

export const rgb = (c: [number, number, number]) => `rgb(${c[0]} ${c[1]} ${c[2]})`;
