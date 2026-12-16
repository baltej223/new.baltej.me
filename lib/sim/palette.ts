/** Age buckets: fixed, quantised steps so colour always reads as a known age range. */
export const AGE_BUCKETS = [
  { min: 1, max: 1, label: "1" },
  { min: 2, max: 2, label: "2" },
  { min: 3, max: 3, label: "3" },
  { min: 4, max: 7, label: "4–7" },
  { min: 8, max: 15, label: "8–15" },
  { min: 16, max: 63, label: "16–63" },
  { min: 64, max: Infinity, label: "64+" },
] as const;

export function bucketOf(age: number): number {
  if (age <= 3) return age - 1;
  if (age <= 7) return 3;
  if (age <= 15) return 4;
  if (age <= 63) return 5;
  return 6;
}

/** Lookup table age → bucket for the full u16 range (cheap per-frame mapping). */
export const BUCKET_LUT: Uint8Array = (() => {
  const lut = new Uint8Array(65536);
  for (let a = 1; a < 65536; a++) lut[a] = bucketOf(a);
  return lut;
})();

export interface Ramp {
  ground: [number, number, number];
  steps: [number, number, number][];
}

function parseColor(value: string): [number, number, number] {
  const v = value.trim();
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = v.match(/\d+(\.\d+)?/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [0, 0, 0];
}

/** Ramp colours live in CSS tokens so palettes are authored in one place. */
export function readRamp(el: Element): Ramp {
  const cs = getComputedStyle(el);
  const steps = AGE_BUCKETS.map((_, i) => parseColor(cs.getPropertyValue(`--age-${i + 1}`)));
  return { ground: parseColor(cs.getPropertyValue("--field-ground")), steps };
}
