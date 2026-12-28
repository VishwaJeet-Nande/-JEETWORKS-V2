"use client";

/** A professional identity card beside a career chart drawn from real dates. */

import "@fontsource-variable/archivo/wdth.css";
import { ArrowUpRight } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { FOCUS, LINKS, POSTS, TIMELINE } from "./data";
import { useCovering } from "./use-covering";
import styles from "./signal.module.css";

const FIRST = 2022;
const END = 2028; // right edge of the chart
const YEARS = Array.from({ length: END - FIRST }, (_, i) => FIRST + i);
const pct = (year: number) => ((year - FIRST) / (END - FIRST)) * 100;

function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
  el.style.setProperty("--gx", `${(x * 100).toFixed(0)}%`);
  el.style.setProperty("--gy", `${(y * 100).toFixed(0)}%`);
}
const level = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};

export default function ProfessionalSignal({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState("role");
  useCovering(root, onCoveringChange);
  const entry = TIMELINE.find((t) => t.id === active)!;

  return (
    <section ref={root} id="profile" className={styles.root} aria-labelledby="signal-title">
      <div className={styles.wrap}>
        <header className={styles.head}>
          <h2 id="signal-title">The Professional Signal</h2>
          <p>Where I am, how I got here and where I am heading.</p>
        </header>

        <div className={styles.layout}>
          <div className={styles.cardColumn}>
            <article className={styles.card} onPointerMove={tilt} onPointerLeave={level} aria-label="Professional identity">
              <div className={styles.photo}>
                {/* the same portrait file the opening uses */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/founder/founder-cutout.webp" width={1030} height={1010} loading="lazy" decoding="async" alt="Portrait of Vishwajeet Nande" />
              </div>
              <div className={styles.identity}>
                <h3>Vishwajeet Nande</h3>
                <p className={styles.headline}>Founder &amp; Product Architect at Inovexia AI Technologies</p>
                <p>MCA candidate at Bharati Vidyapeeth Deemed University. BSc Electronics graduate.</p>
                <a className={styles.connect} href={LINKS.linkedin} target="_blank" rel="noreferrer">
                  Connect on LinkedIn <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <div className={styles.more}>
                  <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
                  <a href={LINKS.portfolio} target="_blank" rel="noreferrer">jeetworks.site <ArrowUpRight size={13} aria-hidden="true" /></a>
                </div>
              </div>
            </article>
          </div>

          <div className={styles.story}>
            <div className={styles.chart}>
              <h3 className={styles.sub}>Experience and education</h3>
              <div className={styles.axis} aria-hidden="true">
                {YEARS.map((y) => <span key={y} style={{ left: `${pct(y)}%` }}>{y}</span>)}
              </div>
              <ol className={styles.tracks}>
                {TIMELINE.map((t, i) => {
                  const point = t.to === undefined;
                  const left = pct(t.from);
                  return (
                    <li key={t.id}>
                      <button type="button" aria-pressed={active === t.id} data-kind={t.kind}
                        onClick={() => setActive(t.id)} onFocus={() => setActive(t.id)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setActive(t.id)}>
                        <span className={styles.label} style={{ "--left": `${left}%` } as CSSProperties} data-late={left > 45}>
                          {t.title}<span className={styles.srOnly}>, {t.at}, {t.when}</span>
                        </span>
                        <span className={styles.lane} aria-hidden="true">
                          <i
                            data-point={point} data-open={t.to === null}
                            style={{ left: `${left}%`, width: point ? undefined : `${pct(t.to ?? END) - left}%`, "--d": `${i * 120}ms` } as CSSProperties}
                          />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className={styles.detail} aria-live="polite">
                <b>{entry.title}</b>
                <span>{entry.at}</span>
                <span>{entry.kind}, {entry.when}</span>
              </p>
            </div>

            <div>
              <h3 className={styles.sub}>Focus areas</h3>
              <dl className={styles.focus}>
                {FOCUS.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.note}</dd></div>)}
              </dl>
            </div>

            {POSTS.length > 0 && (
              <div>
                <h3 className={styles.sub}>Featured posts</h3>
                <ul className={styles.posts}>
                  {POSTS.map((p) => (
                    <li key={p.url}><a href={p.url} target="_blank" rel="noreferrer"><b>{p.title}</b><small>{p.date}</small></a></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
