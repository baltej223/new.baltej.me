"use client";

import { useEffect, useRef } from "react";
import { readRamp } from "@/lib/sim/palette";
import { gossipPlate } from "@/lib/plates/gossip";
import { httpPlate } from "@/lib/plates/http";
import { autoscalePlate } from "@/lib/plates/autoscale";
import { regressionPlate } from "@/lib/plates/regression";
import { signaturePlate } from "@/lib/plates/signature";
import type { PlateProgram, PlateTheme } from "@/lib/plates/types";
import styles from "./plate.module.css";

/** Optional hand-made plates. Any project without one gets `signature`. */
const PROGRAMS = {
  gossip: () => gossipPlate(),
  http: () => httpPlate(),
  regression: () => regressionPlate(),
  autoscale: () => autoscalePlate(),
  signature: (seed: string) => signaturePlate(seed),
} satisfies Record<string, (seed: string) => PlateProgram>;

export type PlateKind = keyof typeof PROGRAMS;

function readTheme(): PlateTheme {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    ramp: readRamp(root),
    ink: v("--ink"),
    ink3: v("--ink-3"),
    rule: v("--rule"),
    ground: v("--field-ground"),
    mono: v("--font-code") || "monospace",
  };
}

export default function Plate({
  kind,
  seed,
  title,
  ratio,
}: {
  kind: PlateKind;
  seed: string;
  title: string;
  ratio: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const capRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: false })!;
    const program = PROGRAMS[kind](seed);
    let theme = readTheme();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let onScreen = false;
    let raf = 0;
    let last = 0;

    const draw = () => {
      program.draw(ctx, theme);
      capRef.current!.textContent = program.caption();
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      program.resize(r.width, r.height, dpr);
      draw();
    };
    const frame = (t: number) => {
      raf = 0;
      if (!onScreen || document.visibilityState !== "visible") {
        last = 0;
        return;
      }
      const dt = last ? Math.min(250, t - last) : 0;
      last = t;
      if (program.update(dt)) draw();
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!reduced && !raf) raf = requestAnimationFrame(frame);
    };

    if (reduced) program.settle();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e?.isIntersecting ?? false;
      kick();
    });
    io.observe(canvas);
    const onVis = () => kick();
    document.addEventListener("visibilitychange", onVis);
    const mo = new MutationObserver(() => {
      theme = readTheme();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [kind, seed]);

  return (
    <figure className={styles.plate}>
      <canvas ref={canvasRef} className={styles.canvas} style={{ "--ratio": ratio } as React.CSSProperties} role="img" aria-label={title} />
      <figcaption className={styles.caption}>
        <span className={styles.title}>{title}</span>
        <span ref={capRef} className={styles.live} />
      </figcaption>
    </figure>
  );
}
