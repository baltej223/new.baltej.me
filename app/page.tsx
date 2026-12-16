import Emergence from "@/components/emergence/Emergence";
import { contact, experience, person, projects, recognition, writing } from "@/content/site";
import s from "./page.module.css";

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
        </nav>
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
          <h2 id="work-h" className={s.sectionHead}>Work</h2>
          <ol className={s.projects}>
            {projects.map((p) => (
              <li key={p.slug} id={p.slug} className={s.project} data-placeholder={p.placeholder || undefined}>
                <p className={s.pDate}>{p.date}</p>
                <h3 className={s.pName}>{p.name}</h3>
                <div className={s.pBody}>
                  <p>{p.summary}</p>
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
                  <p>{e.summary}</p>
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
          <div className={s.prose}>
            <p className={s.draft}>
              [Draft, to be written together] I&rsquo;m in my third year of computer science at Thapar. Most of
              what I know I learned by rebuilding something I was already using, until the parts stopped
              looking like magic. Away from the keyboard: the harmonium and Hindustani classical music,
              poetry, and learning languages.
            </p>
          </div>
        </section>
      </main>

      <footer id="contact" className={`grid ${s.section} ${s.footer}`} aria-labelledby="contact-h">
        <h2 id="contact-h" className={s.sectionHead}>Contact</h2>
        <ul className={s.contact}>
          {contact.map((c) => (
            <li key={c.href}>
              <a href={c.href}>{c.label}</a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  );
}
