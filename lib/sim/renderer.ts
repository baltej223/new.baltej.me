import { BUCKET_LUT, type Ramp } from "./palette";

/**
 * Canvas rendering only — no simulation logic lives here.
 * Field: one square per cell, with a hairline gap at sizes where it reads.
 * History: one thin row per recorded generation, newest at the top.
 */

export function sizeCanvas(canvas: HTMLCanvasElement): { w: number; h: number; dpr: number } {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  return { w, h, dpr };
}

const rgb = (c: [number, number, number]) => `rgb(${c[0]} ${c[1]} ${c[2]})`;

export function drawField(
  ctx: CanvasRenderingContext2D,
  ages: Uint16Array,
  cols: number,
  rows: number,
  ramp: Ramp,
  opts: { transparent?: boolean; gapRatio?: number } = {},
): void {
  const { width: W, height: H } = ctx.canvas;
  if (opts.transparent) {
    ctx.clearRect(0, 0, W, H);
  } else {
    ctx.fillStyle = rgb(ramp.ground);
    ctx.fillRect(0, 0, W, H);
  }
  const cw = W / cols;
  const ch = H / rows;
  const gap = cw >= 6 ? Math.max(1, Math.round(cw * (opts.gapRatio ?? 0.12))) : 0;
  // Batch by bucket: one path + fill per colour step.
  for (let b = 0; b < ramp.steps.length; b++) {
    ctx.beginPath();
    for (let y = 0; y < rows; y++) {
      const row = y * cols;
      const py = Math.round(y * ch);
      const ph = Math.round((y + 1) * ch) - py - gap;
      for (let x = 0; x < cols; x++) {
        const a = ages[row + x]!;
        if (a === 0 || BUCKET_LUT[a] !== b) continue;
        const px = Math.round(x * cw);
        ctx.rect(px, py, Math.round((x + 1) * cw) - px - gap, ph);
      }
    }
    ctx.fillStyle = rgb(ramp.steps[b]!);
    ctx.fill();
  }
}

/** Ring buffer of recorded rows (ages), newest last. */
export class RowHistory {
  readonly cols: number;
  readonly capacity: number;
  private data: Uint16Array;
  private head = 0; // next write slot
  count = 0;

  constructor(cols: number, capacity: number) {
    this.cols = cols;
    this.capacity = capacity;
    this.data = new Uint16Array(cols * capacity);
  }

  push(ages: Uint16Array, rowIndex: number): void {
    const src = rowIndex * this.cols;
    this.data.set(ages.subarray(src, src + this.cols), this.head * this.cols);
    this.head = (this.head + 1) % this.capacity;
    this.count = Math.min(this.count + 1, this.capacity);
  }

  clear(): void {
    this.data.fill(0);
    this.head = 0;
    this.count = 0;
  }

  /** Row i counting back from newest (0 = newest). */
  row(i: number): Uint16Array {
    const slot = (this.head - 1 - i + this.capacity * 2) % this.capacity;
    return this.data.subarray(slot * this.cols, (slot + 1) * this.cols);
  }
}

let scratch: { canvas: OffscreenCanvas | HTMLCanvasElement; img: ImageData } | null = null;

export function drawHistory(ctx: CanvasRenderingContext2D, hist: RowHistory, visibleRows: number, ramp: Ramp): void {
  const { width: W, height: H } = ctx.canvas;
  const cols = hist.cols;
  if (!scratch || scratch.img.width !== cols || scratch.img.height !== visibleRows) {
    const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(cols, visibleRows) : document.createElement("canvas");
    c.width = cols;
    c.height = visibleRows;
    scratch = { canvas: c, img: new ImageData(cols, visibleRows) };
  }
  const px = scratch.img.data;
  const [gr, gg, gb] = ramp.ground;
  for (let r = 0; r < visibleRows; r++) {
    const has = r < hist.count;
    const row = has ? hist.row(r) : null;
    for (let x = 0; x < cols; x++) {
      const o = (r * cols + x) * 4;
      const a = row ? row[x]! : 0;
      const c = a ? ramp.steps[BUCKET_LUT[a]!]! : null;
      px[o] = c ? c[0] : gr;
      px[o + 1] = c ? c[1] : gg;
      px[o + 2] = c ? c[2] : gb;
      px[o + 3] = 255;
    }
  }
  const sctx = scratch.canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  sctx.putImageData(scratch.img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(scratch.canvas, 0, 0, W, H);
}
