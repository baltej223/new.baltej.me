/**
 * Contact form client for the owner's Cloudflare Worker (deployed separately).
 *
 *   POST https://contactbaltej.baltej963.workers.dev/
 *   Content-Type: application/json
 *   Body:  { name, email, message }            all required, trimmed
 *   Limits: name ≤ 100, email ≤ 254, message ≤ 5000 characters
 *   200    { success: true, message }          delivered
 *   400    { error }                           missing fields / invalid email / too long
 *   405    { error }                           wrong method
 *   500    { success: false, error }           delivery failed
 * CORS is open (`*`). There is no CAPTCHA or rate limiting on the Worker, so the
 * client keeps a honeypot field and never sends a message when it is filled.
 *
 * Build-time override: NEXT_PUBLIC_CONTACT_ENDPOINT. Setting it to "stub" makes
 * `sendMessage` send nothing and report `stub: true` (the UI then says "test mode").
 */

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot. Never sent; a filled value means a bot. */
  company: string;
}

export type ContactField = "name" | "email" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;

/** `error` is always a complete, visitor-facing sentence. */
export type SendResult = { ok: true; stub: boolean } | { ok: false; error: string };

export const LIMITS = { name: 100, email: 254, message: 5000 } as const;

const DEFAULT_ENDPOINT = "https://contactbaltej.baltej963.workers.dev/";
const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || DEFAULT_ENDPOINT;
export const isStub = ENDPOINT === "stub";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validate(p: ContactPayload): ContactErrors {
  const e: ContactErrors = {};
  const name = p.name.trim();
  const email = p.email.trim();
  const message = p.message.trim();
  if (!name) e.name = "Add your name.";
  else if (name.length > LIMITS.name) e.name = `Keep it under ${LIMITS.name} characters.`;
  if (!email) e.email = "Add an email address so I can reply.";
  else if (email.length > LIMITS.email || !EMAIL.test(email)) e.email = "That doesn't look like an email address.";
  if (!message) e.message = "Write a message.";
  else if (message.length > LIMITS.message) e.message = `Keep it under ${fmtN(LIMITS.message)} characters.`;
  return e;
}

const fmtN = (n: number) => new Intl.NumberFormat("en-US").format(n);

/** Map the Worker's known errors to sentences; anything else gets a generic line. */
function explain(status: number, error: unknown): string {
  if (status === 400 && typeof error === "string") {
    if (/invalid email/i.test(error)) return "The server didn't accept that email address.";
    if (/length/i.test(error)) return "One of the fields is too long.";
    if (/required/i.test(error)) return "All three fields are needed.";
  }
  if (status >= 500) return "The mail service couldn't send it just now.";
  return "Something went wrong on the way.";
}

export async function sendMessage(p: ContactPayload): Promise<SendResult> {
  if (p.company) return { ok: true, stub: false }; // honeypot: quietly drop bot submissions

  const body = { name: p.name.trim(), email: p.email.trim(), message: p.message.trim() };

  if (isStub) {
    await new Promise((r) => setTimeout(r, 600));
    console.info("[contact] stub endpoint: message not sent", body);
    return { ok: true, stub: true };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    let data: { success?: unknown; error?: unknown } = {};
    try {
      data = (await res.json()) as typeof data;
    } catch {}
    if (res.ok && data.success === true) return { ok: true, stub: false };
    return { ok: false, error: explain(res.status, data.error) };
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === "AbortError";
    return {
      ok: false,
      error: timedOut ? "The request took too long and was cancelled." : "Couldn't reach the mail service. Check your connection.",
    };
  } finally {
    clearTimeout(timer);
  }
}
