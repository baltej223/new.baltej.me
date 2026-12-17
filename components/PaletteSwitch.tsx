"use client";

import { useEffect, useState } from "react";
import { PALETTE_KEY as KEY } from "@/lib/palette-boot";
import s from "./palette-switch.module.css";

export const PALETTES = [
  { id: "cooling", name: "Cooling" },
  { id: "paper", name: "Paper" },
  { id: "dye", name: "Dye" },
  { id: "graphite", name: "Graphite" },
  { id: "night", name: "Night" },
] as const;

type Id = (typeof PALETTES)[number]["id"];

function current(): Id {
  const p = document.documentElement.dataset.palette as Id | undefined;
  return PALETTES.some((x) => x.id === p) ? p! : "cooling";
}

export default function PaletteSwitch() {
  const [id, setId] = useState<Id>("cooling");

  useEffect(() => setId(current()), []);

  const next = () => {
    const i = PALETTES.findIndex((p) => p.id === id);
    const n = PALETTES[(i + 1) % PALETTES.length]!.id;
    if (n === "cooling") delete document.documentElement.dataset.palette;
    else document.documentElement.dataset.palette = n;
    try {
      localStorage.setItem(KEY, n);
    } catch {
      /* storage unavailable: the choice lasts for this page view */
    }
    setId(n);
  };

  const name = PALETTES.find((p) => p.id === id)!.name;

  return (
    <button type="button" className={s.btn} onClick={next} aria-label={`Colour palette: ${name}. Change palette`}>
      <span className={s.swatches} aria-hidden="true">
        <i style={{ background: "var(--age-1)" }} />
        <i style={{ background: "var(--age-4)" }} />
        <i style={{ background: "var(--age-7)" }} />
      </span>
      <span className={s.name}>{name}</span>
    </button>
  );
}
