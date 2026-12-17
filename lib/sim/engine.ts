/**
 * PROTOTYPE ENGINE — temporary TypeScript stand-in used during visual
 * prototyping (Phase 2). Phase 3 replaces it with the Rust/WASM engine
 * running in a Web Worker behind the same `LifeEngine` interface.
 *
 * Rules: Conway B3/S23 on a torus, synchronous double-buffered updates.
 * Ages: newborn = 1, survivors increment (saturating), dead = 0.
 */

export interface LifeEngine {
  readonly width: number;
  readonly height: number;
  readonly generation: number;
  readonly population: number;
  /** Age per cell for the current generation; 0 means dead. Row-major. */
  ages(): Uint16Array;
  step(): void;
  setAlive(x: number, y: number): void;
  /** Replace the whole field with the given ages (row-major); generation resets to 0. */
  load(ages: Uint16Array): void;
  clear(): void;
  seedRandom(seed: number, density: number): void;
}

const AGE_MAX = 0xffff;

export class PrototypeLife implements LifeEngine {
  readonly width: number;
  readonly height: number;
  generation = 0;
  population = 0;
  private cur: Uint16Array;
  private nxt: Uint16Array;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.cur = new Uint16Array(width * height);
    this.nxt = new Uint16Array(width * height);
  }

  ages(): Uint16Array {
    return this.cur;
  }

  step(): void {
    const { width: w, height: h, cur, nxt } = this;
    let pop = 0;
    for (let y = 0; y < h; y++) {
      const up = ((y + h - 1) % h) * w;
      const row = y * w;
      const down = ((y + 1) % h) * w;
      for (let x = 0; x < w; x++) {
        const l = (x + w - 1) % w;
        const r = (x + 1) % w;
        const n =
          (cur[up + l]! > 0 ? 1 : 0) + (cur[up + x]! > 0 ? 1 : 0) + (cur[up + r]! > 0 ? 1 : 0) +
          (cur[row + l]! > 0 ? 1 : 0) + (cur[row + r]! > 0 ? 1 : 0) +
          (cur[down + l]! > 0 ? 1 : 0) + (cur[down + x]! > 0 ? 1 : 0) + (cur[down + r]! > 0 ? 1 : 0);
        const age = cur[row + x]!;
        let out = 0;
        if (age > 0) {
          if (n === 2 || n === 3) out = age < AGE_MAX ? age + 1 : AGE_MAX;
        } else if (n === 3) {
          out = 1;
        }
        nxt[row + x] = out;
        if (out) pop++;
      }
    }
    this.cur = nxt;
    this.nxt = cur;
    this.population = pop;
    this.generation++;
  }

  setAlive(x: number, y: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = y * this.width + x;
    if (this.cur[i] === 0) {
      this.cur[i] = 1;
      this.population++;
    }
  }

  load(ages: Uint16Array): void {
    let pop = 0;
    for (let i = 0; i < this.cur.length; i++) {
      const a = ages[i] ?? 0;
      this.cur[i] = a;
      if (a) pop++;
    }
    this.population = pop;
    this.generation = 0;
  }

  clear(): void {
    this.cur.fill(0);
    this.population = 0;
  }

  seedRandom(seed: number, density: number): void {
    const rand = mulberry32(seed);
    let pop = 0;
    for (let i = 0; i < this.cur.length; i++) {
      const alive = rand() < density;
      this.cur[i] = alive ? 1 : 0;
      if (alive) pop++;
    }
    this.population = pop;
    this.generation = 0;
  }
}

export function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
