"use client";

import { useRef, useState } from "react";
import { LIMITS, isStub, sendMessage, validate, type ContactErrors, type ContactField, type ContactPayload } from "@/lib/contact";
import s from "./contact-form.module.css";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; error: string }
  | { kind: "sent"; stub: boolean; receipt: { name: string; email: string; chars: number; at: string } };

const EMPTY: ContactPayload = { name: "", email: "", message: "", company: "" };
const fmt = new Intl.NumberFormat("en-US");
const time = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [values, setValues] = useState<ContactPayload>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  };
  const sentRef = useRef<HTMLHeadingElement>(null);
  const inFlight = useRef(false);

  const set = (k: keyof ContactPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    // Once a field has been flagged, re-check it as the visitor fixes it.
    if (k !== "company" && errors[k]) setErrors((prev) => ({ ...prev, [k]: validate(next)[k] }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    const found = validate(values);
    setErrors(found);
    const first = (["name", "email", "message"] as ContactField[]).find((k) => found[k]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    inFlight.current = true;
    setStatus({ kind: "sending" });
    const res = await sendMessage(values);
    inFlight.current = false;
    if (!res.ok) {
      // Keep everything the visitor typed.
      setStatus({ kind: "error", error: res.error });
      return;
    }
    setStatus({
      kind: "sent",
      stub: res.stub,
      receipt: { name: values.name.trim(), email: values.email.trim(), chars: values.message.trim().length, at: time.format(new Date()) },
    });
    setValues(EMPTY);
    requestAnimationFrame(() => sentRef.current?.focus());
  };

  if (status.kind === "sent") {
    const r = status.receipt;
    return (
      <div className={s.sent}>
        <h2 ref={sentRef} tabIndex={-1} className={s.sentHead}>
          {status.stub ? "Not sent: test mode." : "Sent. Thank you."}
        </h2>
        <p className={s.sentText}>
          {status.stub
            ? "The sending service isn't connected yet, so this message went nowhere. Please email me directly for now."
            : "Your message is on its way to my inbox. I'll reply to the address you gave."}
        </p>
        <dl className={s.receipt}>
          <div><dt>From</dt><dd>{r.name} &lt;{r.email}&gt;</dd></div>
          <div><dt>Length</dt><dd>{fmt.format(r.chars)} characters</dd></div>
          <div><dt>{status.stub ? "Attempted" : "Sent"}</dt><dd>{r.at}</dd></div>
        </dl>
        <p className={s.sentActions}>
          {status.stub ? <a href={`mailto:${fallbackEmail}`}>Email {fallbackEmail}</a> : null}
          <button type="button" className={s.textButton} onClick={() => setStatus({ kind: "idle" })}>
            Write another
          </button>
        </p>
      </div>
    );
  }

  const count = values.message.trim().length;
  const sending = status.kind === "sending";

  return (
    <form className={s.form} onSubmit={submit} noValidate aria-describedby="form-note">
      <Field n="01" id="name" label="Your name" error={errors.name}>
        <input
          ref={refs.name}
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={LIMITS.name}
          value={values.name}
          onChange={set("name")}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
          required
        />
      </Field>
      <Field n="02" id="email" label="Email, for the reply" error={errors.email}>
        <input
          ref={refs.email}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          maxLength={LIMITS.email}
          value={values.email}
          onChange={set("email")}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          required
        />
      </Field>
      <Field
        n="03"
        id="message"
        label="Message"
        error={errors.message}
        aside={
          <span className={count > LIMITS.message ? s.over : undefined} aria-hidden="true">
            {fmt.format(count)} / {fmt.format(LIMITS.message)}
          </span>
        }
      >
        <textarea
          ref={refs.message}
          id="message"
          name="message"
          rows={8}
          value={values.message}
          onChange={set("message")}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "message-error" : undefined}
          required
        />
      </Field>

      {/* Honeypot: hidden from people, filled by naive bots; the worker drops such messages. */}
      <div className={s.trap} aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" value={values.company} onChange={set("company")} />
      </div>

      <div className={s.submitRow}>
        <button type="submit" className={s.submit} disabled={sending} aria-disabled={sending}>
          {sending ? "Sending…" : "Send message"}
        </button>
        <p id="form-note" className={s.note}>
          {isStub ? "Test mode: the sending service isn't connected, so nothing will be delivered." : "Delivered straight to my inbox."}
        </p>
      </div>

      <p className={s.status} role="status" aria-live="polite">
        {status.kind === "error" ? (
          <>
            Not sent. {status.error} Your message is still here, so you can try again, or email{" "}
            <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>.
          </>
        ) : null}
      </p>
    </form>
  );
}

function Field({
  n,
  id,
  label,
  error,
  aside,
  children,
}: {
  n: string;
  id: string;
  label: string;
  error?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className={s.field} data-invalid={error ? "" : undefined}>
      <div className={s.labelRow}>
        <label htmlFor={id}>
          <span className={s.num}>{n}</span>
          {label}
        </label>
        {aside ? <span className={s.aside}>{aside}</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className={s.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
