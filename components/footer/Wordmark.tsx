"use client";

import { useEffect, useRef, useState } from "react";
import { PrototypeLife } from "@/lib/sim/engine";
import { readRamp, type Ramp } from "@/lib/sim/palette";
import { drawField, sizeCanvas } from "@/lib/sim/renderer";
import s from "./footer.module.css";

/**
 * The footer wordmark: the name set in Archivo, rasterised into Life cells.
 * Static until the visitor presses Run; then plain B3/S23 takes it apart.
 * Letter cells start at age 64 (the settled "ink" bucket), so anything newborn
 * shows up hot against them.
 */
const TEXT = "Baltej Singh";
const TARGET_CELL_PX = 7;
const PAD = 2; // empty cells around the letters, so the torus doesn't fuse edges at once
const GEN_PER_SEC = 10;
const fmt = new Intl.NumberFormat("en-US");

function rasterise(cols: number): { ages: Uint16Array; cols: number; rows: number } {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const font = (px: number) => `800 ${px}px ${family}`;
  if ("fontStretch" in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "expanded";
  ctx.font = font(100);
  const m = ctx.measureText(TEXT);
  const inner = cols - PAD * 2;
  const size = (100 * inner) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  ctx.font = font(size);
  const mm = ctx.measureText(TEXT);
  const textRows = Math.ceil(mm.actualBoundingBoxAscent + mm.actualBoundingBoxDescent);
  const rows = textRows + PAD * 2;
  c.width = cols;
  c.height = rows;
  if ("fontStretch" in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "expanded";
  ctx.font = font(size);
  ctx.fillStyle = "#000";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(TEXT, PAD + mm.actualBoundingBoxLeft, PAD + mm.actualBoundingBoxAscent);
  const px = ctx.getImageData(0, 0, cols, rows).data;
  const ages = new Uint16Array(cols * rows);
  for (let i = 0; i < ages.length; i++) if (px[i * 4 + 3]! > 110) ages[i] = 64;
  return { ages, cols, rows };
}

export default function Wordmark() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const genRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const gridRef = useRef<HTMLSpanElement>(null);
  const [running, setRunning] = useState(false);
  const api = useRef<{ toggle(): void; reset(): void } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let ramp: Ramp = readRamp(canvas);
    let initial: Uint16Array = new Uint16Array(1);
    let cols = 0;
    let rows = 0;
    let engine = new PrototypeLife(1, 1);
    let run = false;
    let onScreen = false;
    let pageVisible = document.visibilityState === "visible";
    let dirty = true;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let built = false;

    const build = () => {
      const w = canvas.parentElement!.getBoundingClientRect().width;
      const target = Math.max(60, Math.round(w / TARGET_CELL_PX));
      if (built && target === cols) return;
      const r = rasterise(target);
      cols = r.cols;
      rows = r.rows;
      initial = r.ages;
      engine = new PrototypeLife(cols, rows);
      engine.load(initial);
      canvas.style.aspectRatio = `${cols} / ${rows}`;
      gridRef.current!.textContent = `${cols}×${rows}`;
      built = true;
      dirty = true;
    };

    const shouldRun = () => run && onScreen && pageVisible;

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
        sizeCanvas(canvas);
        drawField(ctx, engine.ages(), cols, rows, ramp, { transparent: true });
        genRef.current!.textContent = fmt.format(engine.generation);
        popRef.current!.textContent = fmt.format(engine.population);
        dirty = false;
      }
      if (shouldRun() || dirty) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e?.isIntersecting ?? false;
      kick();
    });
    io.observe(canvas);
    const onVis = () => {
      pageVisible = document.visibilityState === "visible";
      kick();
    };
    document.addEventListener("visibilitychange", onVis);
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const before = cols;
        build();
        if (cols !== before && run) {
          run = false;
          setRunning(false);
        }
        dirty = true;
        kick();
      }, 120);
    });
    const mo = new MutationObserver(() => {
      ramp = readRamp(canvas);
      dirty = true;
      kick();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });

    // Wait for Archivo, or the wordmark would be rasterised in the fallback face.
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      build();
      ro.observe(canvas.parentElement!);
      kick();
    });

    api.current = {
      toggle() {
        run = !run;
        setRunning(run);
        kick();
      },
      reset() {
        engine.load(initial);
        dirty = true;
        kick();
      },
    };

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className={s.wordmark}>
      <div className={s.wordmarkCanvasWrap}>
        <canvas
          ref={canvasRef}
          className={s.wordmarkCanvas}
          role="img"
          aria-label={`${TEXT}, drawn in Game of Life cells`}
          onClick={() => api.current?.toggle()}
        />
      </div>
      <div className={s.wordmarkRail}>
        <p>
          The name above is Archivo set in <span ref={gridRef}>—</span> cells. Run it and Conway&rsquo;s rules take it
          apart: generation <span ref={genRef} className={s.num}>0</span>, <span ref={popRef} className={s.num}>0</span>{" "}
          cells alive.
        </p>
        <div className={s.controls}>
          <button type="button" onClick={() => api.current?.toggle()} aria-pressed={running}>
            {running ? "Pause" : "Run"}
          </button>
          <button type="button" onClick={() => api.current?.reset()}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
