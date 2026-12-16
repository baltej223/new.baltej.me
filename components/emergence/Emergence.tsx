"use client";

import { useEffect, useRef, useState } from "react";
import { PrototypeLife } from "@/lib/sim/engine";
import { AGE_BUCKETS, readRamp, type Ramp } from "@/lib/sim/palette";
import { RowHistory, drawField, drawHistory, sizeCanvas } from "@/lib/sim/renderer";
import styles from "./emergence.module.css";

const COLS = 96;
const ROWS = 48;
const SAMPLE_ROW = 24;
const HISTORY_CAPACITY = 600;
const HISTORY_ROW_PX = 3; // CSS px per recorded generation
const GEN_PER_SEC = 12;
const DENSITY = 0.3;

const fmt = new Intl.NumberFormat("en-US");

export default function Emergence() {
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const histRef = useRef<HTMLCanvasElement>(null);
  const genRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const seedRef = useRef<HTMLSpanElement>(null);
  const [running, setRunning] = useState(true);
  const [status, setStatus] = useState<"running" | "paused" | "reduced">("running");
  const api = useRef<{ toggle(): void; step(): void; reseed(): void } | null>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const field = fieldRef.current!;
    const hist = histRef.current!;
    const fctx = field.getContext("2d", { alpha: false })!;
    const hctx = hist.getContext("2d", { alpha: false })!;
    const engine = new PrototypeLife(COLS, ROWS);
    const history = new RowHistory(COLS, HISTORY_CAPACITY);
    let ramp: Ramp = readRamp(root);
    let visibleRows = 1;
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

    const advance = () => {
      engine.step();
      history.push(engine.ages(), SAMPLE_ROW);
      dirty = true;
    };

    const reseed = () => {
      seed = (crypto.getRandomValues(new Uint32Array(1))[0] ?? 1) >>> 0;
      engine.seedRandom(seed, DENSITY);
      history.clear();
      history.push(engine.ages(), SAMPLE_ROW);
      // Warm-up: compute real generations so the record has content on first view.
      for (let i = 1; i < visibleRows; i++) advance();
      seedRef.current!.textContent = seed.toString(16).padStart(8, "0");
      dirty = true;
    };

    const resize = () => {
      sizeCanvas(field);
      sizeCanvas(hist);
      visibleRows = Math.min(
        HISTORY_CAPACITY,
        Math.max(1, Math.floor(hist.getBoundingClientRect().height / HISTORY_ROW_PX)),
      );
      dirty = true;
    };

    const shouldRun = () => !userPaused && onScreen && pageVisible;

    const frame = (t: number) => {
      raf = 0;
      if (shouldRun()) {
        acc += Math.min(250, t - (last || t));
        last = t;
        const interval = 1000 / GEN_PER_SEC;
        let steps = 0;
        while (acc >= interval && steps < 2) {
          advance();
          acc -= interval;
          steps++;
        }
        if (steps === 2) acc = 0;
      } else {
        last = 0;
        acc = 0;
      }
      if (dirty) {
        drawField(fctx, engine.ages(), COLS, ROWS, ramp);
        drawHistory(hctx, history, visibleRows, ramp);
        telemetry();
        dirty = false;
      }
      if (shouldRun() || dirty) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // Drawing cells with pointer / touch.
    let drawing = false;
    const paint = (e: PointerEvent) => {
      const r = field.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * COLS);
      const y = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
      engine.setAlive(x, y);
      dirty = true;
      kick();
    };
    const down = (e: PointerEvent) => {
      drawing = true;
      field.setPointerCapture(e.pointerId);
      paint(e);
    };
    const move = (e: PointerEvent) => drawing && paint(e);
    const up = () => (drawing = false);
    field.addEventListener("pointerdown", down);
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerup", up);
    field.addEventListener("pointercancel", up);

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      kick();
    });
    io.observe(root);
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
    ro.observe(hist);
    const mo = new MutationObserver(() => {
      ramp = readRamp(root);
      dirty = true;
      kick();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });

    resize();
    reseed();
    if (reduced) {
      setRunning(false);
      setStatus("reduced");
    }
    kick();

    api.current = {
      toggle() {
        userPaused = !userPaused;
        setRunning(!userPaused);
        setStatus(userPaused ? "paused" : "running");
        kick();
      },
      step() {
        advance();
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
      field.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.fieldWrap}>
        <canvas
          ref={fieldRef}
          className={styles.field}
          role="img"
          aria-label="Live Conway's Game of Life simulation. Draw on it to add living cells."
        />
        <span className={styles.sample} style={{ top: `${((SAMPLE_ROW + 0.5) / ROWS) * 100}%` }} aria-hidden="true" />
      </div>

      <div className={styles.rail}>
        <dl className={styles.telemetry}>
          <div><dt>Rule</dt><dd className={styles.config}>B3/S23</dd></div>
          <div><dt>Grid</dt><dd className={styles.config}>{COLS}×{ROWS} torus</dd></div>
          <div><dt>Generation</dt><dd><span ref={genRef}>0</span></dd></div>
          <div><dt>Population</dt><dd><span ref={popRef}>0</span></dd></div>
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

      <figure className={styles.record}>
        <div className={styles.historyWrap}>
          <canvas
            ref={histRef}
            className={styles.history}
            role="img"
            aria-label={`History of row ${SAMPLE_ROW}: one line per generation, newest at the top.`}
          />
        </div>
        <figcaption className={styles.caption}>
          <span>
            Row {SAMPLE_ROW}, recorded once per generation, newest at top.
            {status === "reduced" ? " Paused for reduced motion." : ""}
          </span>
          <ol className={styles.key} aria-label="Cell age in generations">
            {AGE_BUCKETS.map((b, i) => (
              <li key={b.label}>
                <i style={{ background: `var(--age-${i + 1})` }} />
                {b.label}
              </li>
            ))}
          </ol>
        </figcaption>
      </figure>
    </div>
  );
}
