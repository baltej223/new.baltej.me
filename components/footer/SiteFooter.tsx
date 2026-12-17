import Wordmark from "./Wordmark";
import { contact } from "@/content/site";
import s from "./footer.module.css";

const EMAIL = contact[0]!;
const by = (label: string) => contact.find((c) => c.label === label)!;

const COLUMNS = [
  {
    head: "Index",
    links: [
      { label: "Work", href: "/#work" },
      { label: "Writing", href: "/#writing" },
      { label: "About", href: "/#about" },
      { label: "Write to me", href: "/contact" },
    ],
  },
  {
    head: "Elsewhere",
    links: ["GitHub", "LinkedIn", "X", "LeetCode"].map((l) => by(l)),
  },
  {
    head: "Documents",
    links: [
      { label: "Résumé (PDF)", href: by("Résumé (PDF)").href },
      { label: "Posts", href: "https://posts.baltej.me" },
      { label: "Medium", href: "https://medium.com/@baltej223" },
    ],
  },
];

/** `onContactPage`: the contact page swaps the "Write to me" call for the plain address. */
export default function SiteFooter({ onContactPage = false }: { onContactPage?: boolean }) {
  return (
    <footer id="contact" className={`grid ${s.footer}`} aria-labelledby="footer-h">
      <div className={s.cta}>
        <h2 id="footer-h" className={s.ctaLabel}>
          {onContactPage ? "Or by email" : "Contact"}
        </h2>
        {onContactPage ? (
          <p className={`${s.ctaBig} ${s.ctaEmail}`}>
            <a href={EMAIL.href}>{EMAIL.label}</a>
          </p>
        ) : (
          <>
            <p className={s.ctaBig}>
              <a href="/contact">
                Write to me <span aria-hidden="true">→</span>
              </a>
            </p>
            <p className={s.ctaSmall}>
              or <a href={EMAIL.href}>{EMAIL.label}</a>
            </p>
          </>
        )}
      </div>

      <nav className={s.cols} aria-label="Footer">
        {COLUMNS.map((c) => (
          <div key={c.head} className={s.col}>
            <h3 className={s.colHead}>{c.head}</h3>
            <ul>
              {c.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={s.full}>
        <Wordmark />
      </div>

      <div className={s.base}>
        <p>© {new Date().getFullYear()} Baltej Singh · Patiala, Punjab</p>
        <p className={s.top}>
          <a href="#">Back to top ↑</a>
        </p>
      </div>
    </footer>
  );
}
