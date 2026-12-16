import { mulberry32 } from "@/lib/sim/engine";
import { BUCKET_LUT } from "@/lib/sim/palette";
import { rgb, type PlateProgram } from "./types";

/**
 * Illustration of one kernel launch through opencl-rs:
 * execute_kernel(source, THREADS) → Vec<f32> of length THREADS.
 * 2,048 work-items in work-groups of 64 (one row each) run in waves;
 * each cell's colour is how long ago that work-item wrote its output.
 * Then the output buffer is read back into the host Vec<f32>.
 */
export function ndrangePlate(): PlateProgram {
  const COLS = 64; // work-group size, one group per row
  const GROUPS = 32;
  const N = COLS * GROUPS;
  const WAVE = 4; // groups resident at once (illustrative)
  const TICK_MS = 40;
  const rand = mulberry32(0x5eed);

  type Phase = "enqueue" | "execute" | "read back" | "done";
  let phase: Phase = "enqueue";
  let t = 0; // ticks within phase
  let wave = 0;
  let launches = 0;
  const doneAt = new Int32Array(N).fill(-1); // global tick when written
  let finishTick = new Int32Array(COLS * WAVE); // per-item planned finish within wave
  let readBack = 0; // groups copied to host
  let clock = 0;
  let acc = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;

  const planWave = () => {
    finishTick = new Int32Array(COLS * WAVE);
    for (let i = 0; i < finishTick.length; i++) finishTick[i] = 2 + Math.floor(rand() * 9);
  };

  const reset = () => {
    phase = "enqueue";
    t = 0;
    wave = 0;
    readBack = 0;
    doneAt.fill(-1);
    launches++;
  };

  const tick = () => {
    clock++;
    t++;
    if (phase === "enqueue") {
      if (t >= 8) {
        phase = "execute";
        t = 0;
        planWave();
      }
    } else if (phase === "execute") {
      const base = wave * WAVE * COLS;
      let all = true;
      for (let i = 0; i < WAVE * COLS; i++) {
        const g = base + i;
        if (g >= N) continue;
        if (doneAt[g]! < 0) {
          if (t >= finishTick[i]!) doneAt[g] = clock;
          else all = false;
        }
      }
      if (all) {
        wave++;
        t = 0;
        planWave();
        if (wave * WAVE >= GROUPS) phase = "read back";
      }
    } else if (phase === "read back") {
      readBack = Math.min(GROUPS, readBack + 2);
      if (readBack >= GROUPS) {
        phase = "done";
        t = 0;
      }
    } else if (t >= 40) {
      reset();
    }
  };

  reset();
  for (let i = 0; i < 30; i++) tick();

  return {
    resize(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
    },
    update(dt) {
      acc += dt;
      let dirty = false;
      while (acc >= TICK_MS) {
        acc -= TICK_MS;
        tick();
        dirty = true;
      }
      return dirty;
    },
    settle() {
      while (phase !== "done") tick();
      t = -Infinity;
    },
    draw(ctx, th) {
      const W = w * dpr;
      const H = h * dpr;
      ctx.fillStyle = th.ground;
      ctx.fillRect(0, 0, W, H);
      const pad = 12 * dpr;
      const hostH = Math.round(14 * dpr);
      const sep = Math.round(18 * dpr);
      const gridH = H - pad * 2 - hostH - sep;
      const cw = (W - pad * 2) / COLS;
      const ch = gridH / GROUPS;
      const gap = Math.max(1, Math.round(dpr));
      // device: work-items
      for (let g = 0; g < GROUPS; g++) {
        const active = phase === "execute" && g >= wave * WAVE && g < (wave + 1) * WAVE;
        const y = Math.round(pad + g * ch);
        const rh = Math.round(pad + (g + 1) * ch) - y - gap;
        for (let i = 0; i < COLS; i++) {
          const k = g * COLS + i;
          const x = Math.round(pad + i * cw);
          const rw = Math.round(pad + (i + 1) * cw) - x - gap;
          const at = doneAt[k]!;
          if (at >= 0) {
            const age = clock - at + 1;
            ctx.fillStyle = rgb(th.ramp.steps[BUCKET_LUT[Math.min(age, 65535)]!]!);
          } else {
            ctx.fillStyle = th.rule;
          }
          ctx.fillRect(x, y, rw, rh);
          if (active && at < 0) {
            // resident but not yet written: outlined, so it never reads as a cooled (finished) item
            ctx.strokeStyle = th.ink3;
            ctx.lineWidth = gap;
            ctx.strokeRect(x + gap / 2, y + gap / 2, rw - gap, rh - gap);
          }
        }
      }
      // host: Vec<f32>, one segment per group
      const hy = H - pad - hostH;
      const segW = (W - pad * 2) / GROUPS;
      for (let g = 0; g < GROUPS; g++) {
        const x = Math.round(pad + g * segW);
        ctx.fillStyle = g < readBack ? th.ink : th.rule;
        ctx.fillRect(x, hy, Math.round(pad + (g + 1) * segW) - x - gap, hostH);
      }
    },
    caption() {
      const written = doneAt.reduce((n, v) => n + (v >= 0 ? 1 : 0), 0);
      const p =
        phase === "enqueue"
          ? "kernel enqueued"
          : phase === "execute"
            ? `executing · wave ${wave + 1} of ${GROUPS / WAVE} · ${written.toLocaleString("en-US")} of ${N.toLocaleString("en-US")} written`
            : phase === "read back"
              ? `reading back into Vec<f32> · ${readBack * COLS} of ${N}`
              : `done · Vec<f32> of ${N.toLocaleString("en-US")}`;
      return `launch ${launches} · ${p}`;
    },
  };
}
