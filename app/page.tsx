import Emergence from "@/components/emergence/Emergence";
import Plate from "@/components/plates/Plate";
import Rich from "@/components/Rich";
import PaletteSwitch from "@/components/PaletteSwitch";
import { contact, experience, person, projects, recognition, writing } from "@/content/site";
import s from "./page.module.css";

const BOLS = ["dha", "dhin", "dhin", "dha", "dha", "dhin", "dhin", "dha", "dha", "tin", "tin", "ta", "ta", "dhin", "dhin", "dha"];
const MARKS: Record<number, string> = { 0: "X", 4: "2", 8: "0", 12: "3" };
const TEENTAAL = BOLS.map((bol, i) => ({
  bol,
  mark: MARKS[i] ?? "",
  kind: i === 0 ? "sam" : i === 8 ? "khali" : i % 4 === 0 ? "tali" : "beat",
}));

export default function Home() {
  return (
    <>
      <header className={`grid ${s.top}`}>
        <nav className={s.nav} aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#writing">Writing</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <a href="https://baltej.me/resume.pdf">Résumé</a>
          <a href="https://github.com/baltej223">GitHub</a>
        </nav>
        <div className={s.topRight}>
          <PaletteSwitch />
        </div>
      </header>

      <main>
        <section className={`grid ${s.hero}`} aria-labelledby="name">
          <div className={s.identity}>
            <h1 id="name" className={s.name}>
              Baltej
              <br />
              Singh
            </h1>
            <p className={s.intro}>{person.intro}</p>
          </div>

          <div className={s.artwork}>
            <p className={s.artworkNote}>
              <b>Emergence.</b> Conway&rsquo;s Game of Life, running live in your browser. Colour is each
              cell&rsquo;s age. Draw on the field to add cells.
            </p>
            <Emergence />
          </div>

          <div className={s.index}>
            <h2 className={s.indexHead}>Selected work</h2>
            <ol>
              {projects
                .filter((p) => !p.placeholder)
                .slice(0, 6)
                .map((p) => (
                  <li key={p.slug}>
                    <a href={`#${p.slug}`} className={s.indexRow}>
                      <span className={s.indexText}>
                        <span className={s.indexName}>{p.name}</span> <span className={s.indexLine}>{p.line}</span>
                      </span>
                      <span className={s.indexMeta}>{p.lang}</span>
                    </a>
                  </li>
                ))}
            </ol>
            <h2 className={s.indexHead}>Recognition</h2>
            <ul>
              {recognition.map((r) => (
                <li key={r.event} className={s.indexRow}>
                  <span className={s.indexText}>
                    <span className={s.indexName}>{r.what}</span>{" "}
                    <span className={s.indexLine}>
                      {r.event}, {r.where}
                    </span>
                  </span>
                  <span className={s.indexMeta}>{r.date}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="work" className={`grid ${s.section}`} aria-labelledby="work-h">
          <h2 id="work-h" className={s.bigHead}>Work</h2>
          {projects
            .filter((p) => p.featured)
            .map((p) => (
              <article key={p.slug} id={p.slug} className={s.feature}>
                <div className={s.fText}>
                  <p className={s.fMeta}>
                    {p.date} · {p.lang}
                  </p>
                  <h3 className={s.fName}>{p.name}</h3>
                  <p className={s.fSummary}>
                    <Rich text={p.summary} />
                  </p>
                  {p.measured ? (
                    <p className={s.fMeasured}>
                      <span>Measured</span> {p.measured}
                    </p>
                  ) : null}
                  <p className={s.fLinks}>
                    {p.links.map((l) => (
                      <a key={l.href} href={l.href}>
                        {l.label}
                      </a>
                    ))}
                  </p>
                </div>
                <div className={s.fPlate}>
                  <Plate
                    kind={p.plate?.kind ?? "signature"}
                    seed={p.slug}
                    title={p.plate?.title ?? "Game of Life, seeded from this project's name: one row, recorded per generation"}
                    ratio={p.plate?.ratio ?? "16 / 7"}
                  />
                </div>
              </article>
            ))}

          <h3 className={s.alsoHead}>Also</h3>
          <ol className={s.projects}>
            {projects
              .filter((p) => !p.featured)
              .map((p) => (
                <li key={p.slug} id={p.slug} className={s.project} data-placeholder={p.placeholder || undefined}>
                  <p className={s.pDate}>{p.date}</p>
                  <h4 className={s.pName}>{p.name}</h4>
                  <div className={s.pBody}>
                    <p>
                      <Rich text={p.summary} />
                    </p>
                  </div>
                  <div className={s.pSide}>
                    {p.measured ? <p className={s.pMeasured}>{p.measured}</p> : null}
                    <p className={s.pLang}>{p.lang}</p>
                    {p.links.map((l) => (
                      <a key={l.href} href={l.href}>
                        {l.label}
                      </a>
                    ))}
                  </div>
                </li>
              ))}
          </ol>
        </section>

        <section className={`grid ${s.section}`} aria-labelledby="exp-h">
          <h2 id="exp-h" className={s.sectionHead}>Experience</h2>
          <ol className={s.projects}>
            {experience.map((e) => (
              <li key={e.org} className={s.project}>
                <p className={s.pDate}>{e.date}</p>
                <h3 className={s.pName}>{e.role}</h3>
                <div className={s.pBody}>
                  <p>
                    <Rich text={e.summary} />
                  </p>
                </div>
                <div className={s.pSide}>
                  <p className={s.pLang}>{e.org}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="writing" className={`grid ${s.section}`} aria-labelledby="writing-h">
          <h2 id="writing-h" className={s.sectionHead}>Writing</h2>
          <div className={s.prose}>
            <p>
              Notes on what I&rsquo;m building and reading, kept at{" "}
              <a href={writing.home}>posts.baltej.me</a>.
            </p>
            <ul className={s.entries}>
              {writing.entries.map((w) => (
                <li key={w.title}>
                  <span className={s.entryDate}>{w.date}</span>
                  <a href={w.href}>{w.title}</a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="about" className={`grid ${s.section}`} aria-labelledby="about-h">
          <h2 id="about-h" className={s.sectionHead}>About</h2>
          <picture className={s.portrait}>
            <source srcSet="/images/baltej.webp" type="image/webp" />
            <img src="/images/baltej.jpg" width={800} height={1000} alt="Baltej Singh" loading="eager" decoding="async" />
          </picture>
          <div className={s.prose}>
            <p>
              I&rsquo;m in my third year of computer science at Thapar. Most of what I know I learned by rebuilding
              something I was already using, until the parts stopped looking like magic. Away from the keyboard:
              Hindustani classical music, poetry, and learning languages.
            </p>
          </div>
          <figure className={s.taal}>
            <ol className={s.taalCycle} aria-label="Teentaal: sixteen beats in four divisions of four">
              {TEENTAAL.map((b, i) => (
                <li key={i} data-kind={b.kind}>
                  <span className={s.taalMark}>{b.mark}</span>
                  <i />
                  <span className={s.taalBol}>{b.bol}</span>
                </li>
              ))}
            </ol>
            <figcaption className={s.taalCap}>
              Teentaal, sixteen beats in four divisions. Claps fall on beats 1, 5 and 13; beat 9 is khali, the
              open wave of the hand.
            </figcaption>
          </figure>
        </section>
      </main>

      <footer id="contact" className={`grid ${s.section} ${s.footer}`} aria-labelledby="contact-h">
        <h2 id="contact-h" className={s.sectionHead}>Contact</h2>
        <p className={s.mail}>
          <a href={contact[0]!.href}>{contact[0]!.label}</a>
        </p>
        <ul className={s.contact}>
          {contact.slice(1).map((c) => (
            <li key={c.href}>
              <a href={c.href}>{c.label}</a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  );
}
