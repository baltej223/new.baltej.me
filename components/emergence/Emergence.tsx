"use client";

import { useEffect, useRef, useState } from "react";
import { PrototypeLife } from "@/lib/sim/engine";
import { AGE_BUCKETS, readRamp, type Ramp } from "@/lib/sim/palette";
import { drawField, sizeCanvas } from "@/lib/sim/renderer";
import styles from "./emergence.module.css";

/**
 * The hero background: a live Game of Life field that fills the hero behind the
 * text. The grid is sized from the hero at a fixed cell size, so its dimensions
 * vary by screen.
 */
const CELL_PX = 12; // CSS px per cell
const GEN_PER_SEC = 8;
const DENSITY = 0.3;
// R-pentomino: stamped by a tap on touch screens (a single cell would die at once).
const R_PENTOMINO: [number, number][] = [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]];

const fmt = new Intl.NumberFormat("en-US");

export default function Emergence({ legendClassName }: { legendClassName?: string }) {
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const genRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const seedRef = useRef<HTMLSpanElement>(null);
  const [running, setRunning] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const api = useRef<{ toggle(): void; step(): void; reseed(): void } | null>(null);

  useEffect(() => {
    const field = fieldRef.current!;
    const ctx = field.getContext("2d")!;
    let cols = 0;
    let rows = 0;
    let engine = new PrototypeLife(1, 1);
    let ramp: Ramp = readRamp(field);
    let seed = 0;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let userPaused = reduced;
    let onScreen = true;
    let pageVisible = document.visibilityState === "visible";
    let dirty = true;
    let raf = 0;
    let last = 0;
    let acc = 0;

    const telemetry = () => {
      genRef.current!.textContent = fmt.format(engine.generation);
      popRef.current!.textContent = fmt.format(engine.population);
    };

    const reseed = () => {
      seed = (crypto.getRandomValues(new Uint32Array(1))[0] ?? 1) >>> 0;
      engine.seedRandom(seed, DENSITY);
      seedRef.current!.textContent = seed.toString(16).padStart(8, "0");
      dirty = true;
    };

    /** Size the canvas; rebuild (and reseed) the grid only when its dimensions change. */
    const resize = () => {
      sizeCanvas(field);
      const r = field.getBoundingClientRect();
      const c = Math.max(8, Math.round(r.width / CELL_PX));
      const h = Math.max(8, Math.round(r.height / CELL_PX));
      if (c !== cols || h !== rows) {
        cols = c;
        rows = h;
        engine = new PrototypeLife(cols, rows);
        reseed();
      }
      dirty = true;
    };

    const shouldRun = () => !userPaused && onScreen && pageVisible;

    const frame = (t: number) => {
      raf = 0;
      if (shouldRun()) {
        acc += Math.min(250, t - (last || t));
        last = t;
        const interval = 1000 / GEN_PER_SEC;
        if (acc >= interval) {
          engine.step();
          acc = acc >= 2 * interval ? 0 : acc - interval;
          dirty = true;
        }
      } else {
        last = 0;
        acc = 0;
      }
      if (dirty) {
        drawField(ctx, engine.ages(), cols, rows, ramp, { transparent: true, gapRatio: 0.3 });
        telemetry();
        dirty = false;
      }
      if (shouldRun() || dirty) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const cellAt = (e: PointerEvent): [number, number] => {
      const r = field.getBoundingClientRect();
      return [Math.floor(((e.clientX - r.left) / r.width) * cols), Math.floor(((e.clientY - r.top) / r.height) * rows)];
    };

    // Mouse / pen: drag to draw cells. Touch: tap to drop an R-pentomino, so the
    // page still scrolls normally when a finger lands on the background.
    let drawing = false;
    let tap: { x: number; y: number } | null = null;
    const paint = (e: PointerEvent) => {
      const [x, y] = cellAt(e);
      engine.setAlive(x, y);
      dirty = true;
      kick();
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        tap = { x: e.clientX, y: e.clientY };
        return;
      }
      drawing = true;
      field.setPointerCapture(e.pointerId);
      paint(e);
    };
    const move = (e: PointerEvent) => drawing && paint(e);
    const up = (e: PointerEvent) => {
      drawing = false;
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10) {
        const [x, y] = cellAt(e);
        for (const [dx, dy] of R_PENTOMINO) engine.setAlive((x + dx - 1 + cols) % cols, (y + dy - 1 + rows) % rows);
        dirty = true;
        kick();
      }
      tap = null;
    };
    const cancel = () => {
      drawing = false;
      tap = null;
    };
    field.addEventListener("pointerdown", down);
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerup", up);
    field.addEventListener("pointercancel", cancel);

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      kick();
    });
    io.observe(field);
    const onVis = () => {
      pageVisible = document.visibilityState === "visible";
      kick();
    };
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => {
      resize();
      kick();
    });
    ro.observe(field);
    const mo = new MutationObserver(() => {
      ramp = readRamp(field);
      dirty = true;
      kick();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });

    resize();
    if (reduced) {
      setRunning(false);
      setReducedMotion(true);
    }
    kick();

    api.current = {
      toggle() {
        userPaused = !userPaused;
        setRunning(!userPaused);
        kick();
      },
      step() {
        engine.step();
        dirty = true;
        kick();
      },
      reseed() {
        reseed();
        kick();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      field.removeEventListener("pointerdown", down);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerup", up);
      field.removeEventListener("pointercancel", cancel);
    };
  }, []);

  return (
    <>
      <canvas
        ref={fieldRef}
        className={styles.field}
        role="img"
        aria-label="Background: a live Conway's Game of Life simulation. Draw on it to add living cells."
      />
      <div className={`${styles.legend} ${legendClassName ?? ""}`}>
        <p className={styles.note}>
          Behind this page: Conway&rsquo;s Game of Life, running live. Colour is each cell&rsquo;s age. Draw on the
          background to add cells{reducedMotion ? ". Paused for reduced motion" : ""}.
        </p>
        <ol className={styles.key} aria-label="Cell age in generations">
          {AGE_BUCKETS.map((b, i) => (
            <li key={b.label}>
              <i style={{ background: `var(--age-${i + 1})` }} />
              {b.label}
            </li>
          ))}
        </ol>
        <div className={styles.rail}>
          <dl className={styles.telemetry}>
            <div><dt>Gen</dt><dd><span ref={genRef}>0</span></dd></div>
            <div><dt>Pop</dt><dd><span ref={popRef}>0</span></dd></div>
            <div><dt>Seed</dt><dd className={styles.config}><span ref={seedRef}>—</span></dd></div>
          </dl>
          <div className={styles.controls}>
            <button type="button" onClick={() => api.current?.toggle()} aria-pressed={!running}>
              {running ? "Pause" : "Run"}
            </button>
            <button type="button" onClick={() => api.current?.step()} disabled={running}>Step</button>
            <button type="button" onClick={() => api.current?.reseed()}>Reseed</button>
          </div>
        </div>
      </div>
    </>
  );
}
