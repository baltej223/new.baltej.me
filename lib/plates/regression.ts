import { mulberry32 } from "@/lib/sim/engine";
import { BUCKET_LUT } from "@/lib/sim/palette";
import { rgb, type PlateProgram } from "./types";

/**
 * Ordinary least squares refit on every new point (closed form).
 * Points are synthetic, generated here; one feature is drawn for legibility.
 * Point colour is how many points ago it arrived.
 */
export function regressionPlate(): PlateProgram {
  const POINT_MS = 260;
  const MAX = 48;
  let rand = mulberry32(7);
  let pts: { x: number; y: number; at: number }[] = [];
  let n = 0;
  let slope = 0;
  let intercept = 0;
  let r2 = 0;
  let trueSlope = 0;
  let trueIntercept = 0;
  let hold = 0;
  let acc = 0;
  let trial = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;

  const reset = () => {
    trial++;
    rand = mulberry32(trial * 2654435761);
    pts = [];
    n = 0;
    trueSlope = 0.35 + rand() * 0.5;
    trueIntercept = 0.1 + rand() * 0.2;
    slope = intercept = r2 = 0;
  };

  const fit = () => {
    const m = pts.length;
    if (m < 2) return;
    let sx = 0, sy = 0;
    for (const p of pts) { sx += p.x; sy += p.y; }
    const mx = sx / m, my = sy / m;
    let sxy = 0, sxx = 0, syy = 0;
    for (const p of pts) {
      sxy += (p.x - mx) * (p.y - my);
      sxx += (p.x - mx) ** 2;
      syy += (p.y - my) ** 2;
    }
    slope = sxx ? sxy / sxx : 0;
    intercept = my - slope * mx;
    let ssr = 0;
    for (const p of pts) ssr += (p.y - (intercept + slope * p.x)) ** 2;
    r2 = syy ? 1 - ssr / syy : 0;
  };

  const tick = () => {
    if (n >= MAX) {
      if (--hold <= 0) reset();
      return;
    }
    const x = 0.04 + rand() * 0.92;
    const noise = (rand() + rand() + rand() - 1.5) * 0.16;
    pts.push({ x, y: Math.min(0.97, Math.max(0.03, trueIntercept + trueSlope * x + noise)), at: n });
    n++;
    fit();
    if (n >= MAX) hold = 14;
  };

  reset();
  for (let k = 0; k < 22; k++) tick();

  return {
    resize(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
    },
    update(dt) {
      acc += dt;
      let dirty = false;
      while (acc >= POINT_MS) {
        acc -= POINT_MS;
        tick();
        dirty = true;
      }
      return dirty;
    },
    settle() {
      while (n < MAX) tick();
      hold = Infinity;
    },
    draw(ctx, t) {
      const W = w * dpr;
      const H = h * dpr;
      ctx.fillStyle = t.ground;
      ctx.fillRect(0, 0, W, H);
      const pad = 12 * dpr;
      const X = (x: number) => pad + x * (W - 2 * pad);
      const Y = (y: number) => H - pad - y * (H - 2 * pad);
      // baseline grid: quarter lines
      ctx.strokeStyle = t.rule;
      ctx.lineWidth = dpr;
      ctx.beginPath();
      for (let k = 0; k <= 4; k++) {
        const yy = Math.round(Y(k / 4)) + 0.5;
        ctx.moveTo(pad, yy);
        ctx.lineTo(W - pad, yy);
      }
      ctx.stroke();
      // residuals
      ctx.strokeStyle = t.ink3;
      ctx.beginPath();
      for (const p of pts) {
        const xx = Math.round(X(p.x)) + 0.5;
        ctx.moveTo(xx, Y(p.y));
        ctx.lineTo(xx, Y(intercept + slope * p.x));
      }
      ctx.stroke();
      // fitted line
      if (pts.length >= 2) {
        ctx.strokeStyle = t.ink;
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        ctx.moveTo(X(0), Y(intercept));
        ctx.lineTo(X(1), Y(intercept + slope));
        ctx.stroke();
      }
      // points as cells
      const s = Math.round(7 * dpr);
      for (const p of pts) {
        const age = n - p.at;
        ctx.fillStyle = rgb(t.ramp.steps[BUCKET_LUT[age]!]!);
        ctx.fillRect(Math.round(X(p.x) - s / 2), Math.round(Y(p.y) - s / 2), s, s);
      }
    },
    caption() {
      return n < 2
        ? `synthetic data · n = ${n}`
        : `synthetic data · n = ${n} · ŷ = ${intercept.toFixed(3)} + ${slope.toFixed(3)}x · R² = ${r2.toFixed(3)}`;
    },
  };
}
