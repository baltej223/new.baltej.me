import PaletteSwitch from "@/components/PaletteSwitch";
import s from "./site-header.module.css";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#writing", label: "Writing" },
  { href: "/#about", label: "About" },
  { href: "/contact", label: "Contact", key: "contact" },
  { href: "https://baltej.me/resume.pdf", label: "Résumé" },
  { href: "https://github.com/baltej223", label: "GitHub" },
] as const;

export default function SiteHeader({ current }: { current?: "contact" }) {
  return (
    <header className={`grid ${s.top}`}>
      <nav className={s.nav} aria-label="Sections">
        {current ? (
          <a href="/" className={s.home}>
            Baltej Singh
          </a>
        ) : null}
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} aria-current={"key" in l && l.key === current ? "page" : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className={s.topRight}>
        <PaletteSwitch />
      </div>
    </header>
  );
}
