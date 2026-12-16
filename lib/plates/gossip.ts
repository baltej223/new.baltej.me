import { mulberry32 } from "@/lib/sim/engine";
import { BUCKET_LUT } from "@/lib/sim/palette";
import { rgb, type PlateProgram } from "./types";

/**
 * Push gossip among N simulated nodes, fanout 1. Each row is one round.
 * Nodes that learned the update in the last three rounds use the age ramp;
 * nodes informed earlier are drawn in the rule colour.
 * Trials repeat and stack, newest at the top.
 */
export function gossipPlate(): PlateProgram {
  const N = 128;
  const ROUND_MS = 140;
  const rand = mulberry32(0x9e3779b9);
  const rows: Uint16Array[] = []; // newest first
  let informedAt = new Int16Array(N);
  let round = 0;
  let trial = 0;
  let hold = 0;
  let lastRounds = 0;
  const finished: number[] = [];
  let acc = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;

  const startTrial = () => {
    informedAt = new Int16Array(N).fill(-1);
    informedAt[Math.floor(rand() * N)] = 0;
    round = 0;
    trial++;
    pushRow();
  };

  const pushRow = () => {
    const row = new Uint16Array(N);
    for (let i = 0; i < N; i++) {
      const at = informedAt[i]!;
      row[i] = at < 0 ? 0 : round - at + 1;
    }
    rows.unshift(row);
    if (rows.length > 400) rows.pop();
  };

  const stepRound = () => {
    round++;
    const senders: number[] = [];
    for (let i = 0; i < N; i++) if (informedAt[i]! >= 0 && informedAt[i]! < round) senders.push(i);
    for (const s of senders) {
      let peer = Math.floor(rand() * (N - 1));
      if (peer >= s) peer++;
      if (informedAt[peer]! < 0) informedAt[peer] = round;
    }
    pushRow();
    if (informedAt.every((v) => v >= 0)) {
      lastRounds = round;
      finished.push(round);
      hold = 1;
    }
  };

  const tick = () => {
    if (hold > 0) {
      hold--;
      if (hold === 0) {
        rows.unshift(new Uint16Array(N)); // blank row between trials
        startTrial();
      }
      return;
    }
    stepRound();
  };

  startTrial();
  for (let k = 0; k < 70; k++) tick(); // begin with real history, not an empty plate

  return {
    resize(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
    },
    update(dt) {
      acc += dt;
      let dirty = false;
      while (acc >= ROUND_MS) {
        acc -= ROUND_MS;
        tick();
        dirty = true;
      }
      return dirty;
    },
    settle() {
      for (let i = 0; i < 160; i++) tick();
    },
    draw(ctx, t) {
      const W = w * dpr;
      const H = h * dpr;
      ctx.fillStyle = t.ground;
      ctx.fillRect(0, 0, W, H);
      const cw = W / N;
      const rh = Math.max(3, Math.round(cw * 0.75));
      const gap = cw >= 5 ? Math.max(1, Math.round(dpr)) : 0;
      const visible = Math.ceil(H / rh);
      for (let r = 0; r < Math.min(visible, rows.length); r++) {
        const row = rows[r]!;
        const y = r * rh;
        for (let i = 0; i < N; i++) {
          const a = row[i]!;
          if (!a) continue;
          // Only the spreading front carries the age ramp; settled nodes recede.
          ctx.fillStyle = a <= 3 ? rgb(t.ramp.steps[BUCKET_LUT[a]!]!) : t.rule;
          const x = Math.round(i * cw);
          ctx.fillRect(x, y, Math.round((i + 1) * cw) - x - gap, rh - gap);
        }
      }
    },
    caption() {
      const done = finished.length;
      const mean = done ? finished.reduce((a, b) => a + b, 0) / done : 0;
      return done
        ? `${N} simulated nodes, fanout 1 · trial ${trial} · last full spread ${lastRounds} rounds · mean ${mean.toFixed(1)} over ${done}`
        : `${N} simulated nodes, fanout 1 · trial ${trial} · round ${round}`;
    },
  };
}
