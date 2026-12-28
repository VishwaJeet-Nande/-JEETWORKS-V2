"use client";

/**
 * The Signal Room. Pick a channel and write; the signal grows as you do.
 * It only reports success after the server confirms the email service accepted the message.
 */

import "@fontsource-variable/archivo/wdth.css";
import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useCovering } from "../signal/use-covering";
import { LINKS } from "../signal/data";
import { CHANNELS, EMAIL, LIMITS, validate, type Fields } from "./validate";
import styles from "./contact.module.css";

const EMPTY: Fields = { name: "", email: "", subject: "", message: "" };
type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

/* one wave, drawn twice as wide as the view so it can slide forever */
const wave = (cycles: number, height: number) => {
  let d = "M0 60";
  for (let x = 4; x <= 2400; x += 4) {
    const t = (x / 1200) * Math.PI * 2;
    d += ` L${x} ${(60 + Math.sin(t * cycles) * height * (0.65 + 0.35 * Math.sin(t * 2))).toFixed(1)}`;
  }
  return d;
};
const WAVES = [[wave(9, 34), wave(14, 16)], [wave(5, 40), wave(11, 20)], [wave(16, 28), wave(7, 24)]];

export default function SignalRoom({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const [channel, setChannel] = useState(0);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const trap = useRef<HTMLInputElement>(null);
  const started = useRef(0);
  const request = useRef<AbortController | null>(null);
  const done = useRef<HTMLDivElement>(null);
  useCovering(root, onCoveringChange);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { if (status.kind === "sent") done.current?.focus(); }, [status.kind]);

  const current = CHANNELS[channel];
  const strength = Math.min(1, fields.message.length / 240);
  const sending = status.kind === "sending";

  const set = (key: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    started.current ||= Date.now();
    setFields((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
    if (status.kind === "error") setStatus({ kind: "idle" });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement).focus();
      return;
    }
    setStatus({ kind: "sending" });
    const controller = (request.current = new AbortController());
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          ...fields, channel: current.id,
          reference: trap.current?.value ?? "",
          elapsed: started.current ? Date.now() - started.current : 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok === true) {
        setStatus({ kind: "sent" });
        setFields(EMPTY);
        started.current = 0;
      } else {
        setErrors(data.fields ?? {});
        setStatus({ kind: "error", message: data.error ?? "Your message was not sent. Try again, or email it instead." });
      }
    } catch {
      setStatus({ kind: "error", message: "Your message may not have been sent: the connection failed or timed out." });
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(fields.subject || current.subject)}&body=${encodeURIComponent(fields.message)}`;

  const field = (key: keyof Fields, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={styles.field} data-invalid={Boolean(errors[key])}>
      <label htmlFor={`signal-${key}`}>{label}</label>
      {key === "message" ? (
        <textarea id={`signal-${key}`} name={key} rows={5} maxLength={LIMITS[key]} value={fields[key]} onChange={set(key)}
          placeholder="What are you building, or thinking about?" required
          aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `signal-${key}-error` : undefined} />
      ) : (
        <input id={`signal-${key}`} name={key} maxLength={LIMITS[key]} value={fields[key]} onChange={set(key)} required
          aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `signal-${key}-error` : undefined} {...props} />
      )}
      {errors[key] && <p id={`signal-${key}-error`} className={styles.error}>{errors[key]}</p>}
    </div>
  );

  return (
    <section ref={root} id="contact" className={styles.root} aria-labelledby="room-title" data-status={status.kind}
      style={{ "--strength": strength } as CSSProperties}>
      <div className={styles.wrap}>
        <header className={styles.head}>
          <h2 id="room-title">Have something ambitious in mind?</h2>
          <p><b>The Signal Room.</b> Choose a channel and tell me about it.</p>
        </header>
      </div>

      <div className={styles.scope} aria-hidden="true">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <g className={styles.gain}>
            <path key={`a${channel}`} d={WAVES[channel][0]} className={styles.waveA} />
            <path key={`b${channel}`} d={WAVES[channel][1]} className={styles.waveB} />
          </g>
        </svg>
      </div>

      <div className={`${styles.wrap} ${styles.console}`}>
        <fieldset className={styles.channels}>
          <legend>Channel</legend>
          {CHANNELS.map((c, i) => (
            <label key={c.id} data-on={i === channel}>
              <input type="radio" name="channel" value={c.id} checked={i === channel} onChange={() => setChannel(i)} />
              <span className={styles.channelName}>{c.name}</span>
              <span className={styles.topics}>{c.topics.map((t) => <span key={t}>{t}</span>)}</span>
            </label>
          ))}
        </fieldset>

        <div className={styles.panel}>
          {status.kind === "sent" ? (
            <div ref={done} className={styles.sent} role="status" tabIndex={-1}>
              <span className={styles.rings}><Check size={30} aria-hidden="true" /></span>
              <h3>Message sent.</h3>
              <p>It is on its way to {EMAIL}. I’ll reply to the address you gave.</p>
              <button type="button" onClick={() => setStatus({ kind: "idle" })}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate aria-busy={sending}>
              <div className={styles.pair}>
                {field("name", "Name", { autoComplete: "name" })}
                {field("email", "Email", { type: "email", autoComplete: "email" })}
              </div>
              {field("subject", "Subject", { placeholder: current.subject })}
              {field("message", "Message")}
              {/* people never see this; automated form fillers do */}
              <div className={styles.trap} aria-hidden="true">
                <label>Leave this empty<input ref={trap} type="text" name="reference_code" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <div className={styles.send}>
                <button type="submit" disabled={sending}>
                  {sending ? <><i className={styles.spinner} aria-hidden="true" /> Sending</> : <>Send message <ArrowUpRight size={18} aria-hidden="true" /></>}
                </button>
                {status.kind === "error" && (
                  <p role="alert" className={styles.failed}>{status.message} <a href={mailto}>Email it instead</a></p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>

      <ul className={`${styles.wrap} ${styles.direct}`}>
        <li><a href={`mailto:${EMAIL}`}><span>Email</span><b>{EMAIL}</b></a></li>
        <li><a href={LINKS.linkedin} target="_blank" rel="noreferrer"><span>LinkedIn</span><b>Vishwajeet Nande</b></a></li>
        <li><a href={LINKS.github} target="_blank" rel="noreferrer"><span>GitHub</span><b>VishwaJeet-Nande</b></a></li>
      </ul>
    </section>
  );
}
