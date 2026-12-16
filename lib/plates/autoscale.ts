import { mulberry32 } from "@/lib/sim/engine";
import { BUCKET_LUT } from "@/lib/sim/palette";
import { rgb, type PlateProgram } from "./types";

/**
 * Horizontal autoscaling on a five-node cluster under a synthetic event load.
 * Time runs left to right, newest at the right edge. Top band: concurrent
 * users. Below: each node's pod slots; a cell's colour is the pod's age.
 * Scale-up is immediate; scale-down waits for a stabilisation window.
 */
export function autoscalePlate(): PlateProgram {
  const NODES = 5;
  const SLOTS = 5; // pod slots drawn per node
  const PEAK = 2000;
  const PER_POD = 100; // target users per pod
  const MIN_PODS = 2;
  const COOLDOWN = 18; // steps of low load before removing a pod
  const STEP_MS = 120;
  const CAP = 600;
  const rand = mulberry32(0xa11ce);

  type Col = { users: number; slots: Uint16Array };
  const cols: Col[] = []; // oldest first
  const slots = new Uint16Array(NODES * SLOTS); // current pod ages (0 = empty)
  let step = 0;
  let event = 0;
  let calm = 0;
  let users = 0;
  let acc = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;

  const pods = () => slots.reduce((n, a) => n + (a ? 1 : 0), 0);

  /** Synthetic event: arrivals ramp to a peak with bursts, then drain. */
  const load = (s: number) => {
    const L = 260;
    const x = (s % L) / L;
    const shape = x < 0.45 ? Math.sin((x / 0.45) * (Math.PI / 2)) ** 2 : x < 0.7 ? 1 : Math.max(0, 1 - (x - 0.7) / 0.25);
    const burst = Math.sin(s * 0.21) * 0.06 + (rand() - 0.5) * 0.05;
    return Math.max(40, Math.round(PEAK * Math.min(1, shape * 0.95 + burst)));
  };

  const addPod = () => {
    // schedule onto the node with fewest pods
    let best = -1;
    let bestCount = Infinity;
    for (let n = 0; n < NODES; n++) {
      let c = 0;
      for (let k = 0; k < SLOTS; k++) if (slots[n * SLOTS + k]) c++;
      if (c < SLOTS && c < bestCount) {
        best = n;
        bestCount = c;
      }
    }
    if (best < 0) return;
    for (let k = 0; k < SLOTS; k++) {
      const i = best * SLOTS + k;
      if (!slots[i]) {
        slots[i] = 1;
        return;
      }
    }
  };

  const removePod = () => {
    // remove the youngest pod on the fullest node
    let target = -1;
    let youngest = Infinity;
    for (let i = 0; i < slots.length; i++) if (slots[i] && slots[i]! < youngest) {
      youngest = slots[i]!;
      target = i;
    }
    if (target >= 0) slots[target] = 0;
  };

  const tick = () => {
    step++;
    if (step % 260 === 0) event++;
    users = load(step);
    for (let i = 0; i < slots.length; i++) if (slots[i]) slots[i] = Math.min(65535, slots[i]! + 1);
    const desired = Math.max(MIN_PODS, Math.min(NODES * SLOTS, Math.ceil(users / PER_POD)));
    let have = pods();
    if (desired > have) {
      calm = 0;
      while (have < desired) {
        addPod();
        have++;
      }
    } else if (desired < have) {
      if (++calm >= COOLDOWN) {
        removePod();
        calm = COOLDOWN - 3;
      }
    } else calm = 0;
    cols.push({ users, slots: slots.slice() });
    if (cols.length > CAP) cols.shift();
  };

  for (let i = 0; i < MIN_PODS; i++) addPod();
  for (let i = 0; i < 230; i++) tick(); // fill the plate with real history before first view

  return {
    resize(cw, ch, d) {
      w = cw;
      h = ch;
      dpr = d;
    },
    update(dt) {
      acc += dt;
      let dirty = false;
      while (acc >= STEP_MS) {
        acc -= STEP_MS;
        tick();
        dirty = true;
      }
      return dirty;
    },
    settle() {},
    draw(ctx, th) {
      const W = w * dpr;
      const H = h * dpr;
      ctx.fillStyle = th.ground;
      ctx.fillRect(0, 0, W, H);
      const pad = 12 * dpr;
      const colW = Math.max(2, Math.round(4 * dpr));
      const visible = Math.min(cols.length, Math.floor((W - pad * 2) / colW));
      const loadH = Math.round((H - pad * 2) * 0.26);
      const nodeGap = Math.round(6 * dpr);
      const top = pad + loadH + nodeGap * 2;
      const bandH = (H - pad - top - nodeGap * (NODES - 1)) / NODES;
      const slotH = bandH / SLOTS;
      const gap = Math.max(1, Math.round(dpr));
      for (let c = 0; c < visible; c++) {
        const col = cols[cols.length - visible + c]!;
        const x = Math.round(W - pad - (visible - c) * colW);
        // load band
        const bh = Math.round((col.users / PEAK) * loadH);
        ctx.fillStyle = th.ink3;
        ctx.fillRect(x, pad + loadH - bh, colW - gap, bh);
        // nodes
        for (let n = 0; n < NODES; n++) {
          const by = top + n * (bandH + nodeGap);
          for (let k = 0; k < SLOTS; k++) {
            const a = col.slots[n * SLOTS + k]!;
            ctx.fillStyle = a ? rgb(th.ramp.steps[BUCKET_LUT[a]!]!) : th.rule;
            const y = Math.round(by + k * slotH);
            ctx.fillRect(x, y, colW - gap, Math.round(by + (k + 1) * slotH) - y - gap);
          }
        }
      }
    },
    caption() {
      return `synthetic load · ${users.toLocaleString("en-US")} users · ${pods()} pods across ${NODES} nodes · target ${PER_POD} users per pod`;
    },
  };
}
