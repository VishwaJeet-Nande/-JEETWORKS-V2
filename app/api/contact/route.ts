/**
 * Contact form delivery through Resend (https://resend.com), using fetch only.
 *
 * Needs, in .env.local and in your host's settings:
 *   RESEND_API_KEY   your Resend key
 *   CONTACT_TO       the inbox that receives messages
 *   CONTACT_FROM     a sender Resend accepts, e.g. "JEETWORKS <site@jeetworks.site>"
 * Without them this answers 503 and the form says the message was not sent.
 */

import { CHANNELS, validate, type Fields } from "@/components/jeetworks/contact/validate";

/* best-effort limit per server instance: 5 messages per address per 10 minutes */
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 600_000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 2000) recent.clear();
  return hits.length > 5;
}

const reply = (status: number, error: string, fields?: Partial<Fields>) =>
  Response.json({ ok: false, error, fields }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && URL.canParse(origin) && new URL(origin).host !== host) return reply(403, "Your message was not sent.");

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 20_000) return reply(413, "That message is too long.");
    body = JSON.parse(text) ?? {};
  } catch {
    return reply(400, "Your message was not sent.");
  }

  const read = (key: string) => (typeof body[key] === "string" ? (body[key] as string).trim() : "");
  const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ");
  const fields: Fields = { name: oneLine(read("name")), email: read("email"), subject: oneLine(read("subject")), message: read("message") };

  // spam checks: the hidden field must be empty and a person takes more than two seconds
  if (read("reference") || Number(body.elapsed) < 2000)
    return reply(400, "Your message was not sent. Wait a moment and try again.");

  const errors = validate(fields);
  if (Object.keys(errors).length) return reply(400, "Check the highlighted fields.", errors);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(ip)) return reply(429, "Too many messages just now. Try again in a few minutes, or email instead.");

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error("Contact form: set RESEND_API_KEY, CONTACT_TO and CONTACT_FROM.");
    return reply(503, "Your message was not sent: the form isn’t connected to email yet.");
  }

  const channel = CHANNELS.find((c) => c.id === body.channel)?.name ?? "General";
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: CONTACT_TO.split(",").map((email) => email.trim()).filter(Boolean),
        reply_to: fields.email,
        subject: `[${channel}] ${fields.subject}`,
        text: `${fields.message}\n\nFrom: ${fields.name} <${fields.email}>\nChannel: ${channel}`,
      }),
    });
    if (!sent.ok) {
      console.error("Contact form: Resend refused the message", sent.status, await sent.text());
      return reply(502, "Your message was not sent: the email service refused it.");
    }
  } catch (error) {
    console.error("Contact form: could not reach Resend", error);
    return reply(502, "Your message was not sent: the email service could not be reached.");
  }
  return Response.json({ ok: true });
}
