import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/footer/SiteFooter";
import ContactForm from "@/components/contact/ContactForm";
import { contact } from "@/content/site";
import s from "./contact.module.css";

export const metadata: Metadata = {
  title: "Write to me · Baltej Singh",
  description: "Send Baltej Singh a message.",
};

const EMAIL = contact[0]!.label;
const ELSEWHERE = [
  { label: "Email", value: EMAIL, href: contact[0]!.href },
  ...contact
    .filter((c) => ["LinkedIn", "GitHub", "X"].includes(c.label))
    .map((c) => ({ label: c.label, value: new URL(c.href).pathname.replace(/^\/(in\/)?|\/$/g, ""), href: c.href })),
];

export default function ContactPage() {
  return (
    <>
      <SiteHeader current="contact" />
      <main className={`grid ${s.page}`}>
        <div className={s.intro}>
          <h1 className={s.head}>
            Write
            <br />
            to me
          </h1>
          <p className={s.lede}>
            About a project, an opportunity, or something you&rsquo;re building. The message comes straight to my inbox,
            and I reply from {EMAIL}.
          </p>
        </div>

        <div className={s.formCol}>
          <ContactForm fallbackEmail={EMAIL} />
        </div>

        <div className={s.elsewhere}>
          <h2 className={s.elseHead}>Or find me elsewhere</h2>
          <ul>
            {ELSEWHERE.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={s.row}>
                  <span className={s.rowLabel}>{l.label}</span>
                  <span className={s.rowValue}>{l.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter onContactPage />
    </>
  );
}
