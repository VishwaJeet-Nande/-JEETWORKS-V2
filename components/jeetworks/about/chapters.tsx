"use client";

/** The five chapters. Every line of text is visible without interaction. */

import { ArrowUpRight } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { ESPORTS, EVENTS, EXECUTION, LEARNING, LINKEDIN, RESEARCH, TRAITS } from "./data";
import styles from "./about.module.css";

function Chapter({ id, title, lede, children }: { id: string; title: string; lede: string; children: ReactNode }) {
  return (
    <article id={`beyond-${id}`} className={`${styles.chapter} ${styles[id]}`} data-chapter={id} aria-labelledby={`beyond-${id}-title`}>
      <div className={styles.wrap}>
        <header className={styles.chapterHead} data-reveal>
          <h3 id={`beyond-${id}-title`}>{title}</h3>
          <p>{lede}</p>
        </header>
        {children}
      </div>
    </article>
  );
}

/* a battle-royale play zone, drawn abstractly: each circle sits inside the one before */
const ZONES = [[200, 200, 182], [218, 188, 137], [202, 174, 96], [220, 186, 60], [212, 178, 28]];

export function Esports() {
  const [zone, setZone] = useState(0);
  return (
    <Chapter id="esports" title="Before the code, the lobby." lede="I come from competitive PUBG Mobile and BGMI. It is where I first practised thinking as a team while the space kept getting smaller.">
      <div className={styles.match}>
        <svg className={styles.map} viewBox="0 0 400 400" aria-hidden="true">
          {[80, 160, 240, 320].map((v) => <path key={v} d={`M${v} 0V400M0 ${v}H400`} className={styles.gridline} />)}
          <path d="M14 76 386 300" className={styles.flight} />
          {ZONES.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} data-on={i === zone} data-past={i < zone} className={styles.zone} />
          ))}
          <g className={styles.squad} style={{ translate: `${[-92, -54, -30, -12, 0][zone]}px ${[96, 64, 34, 20, 4][zone]}px` }}>
            {[[0, 0], [14, -9], [16, 12], [-10, 13]].map(([dx, dy], i) => <circle key={i} cx={212 + dx} cy={178 + dy} r="5" />)}
          </g>
        </svg>
        <ol className={styles.traits}>
          {ESPORTS.map((t, i) => (
            <li key={t.name}>
              <button type="button" aria-pressed={i === zone} onClick={() => setZone(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setZone(i)} onFocus={() => setZone(i)}>
                <b>{t.name}</b><span>{t.note}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className={styles.lan} data-reveal>I have also helped organise a <strong>BGMI esports LAN event in Pune</strong>.</p>
    </Chapter>
  );
}

export function Leadership() {
  return (
    <Chapter id="leadership" title="Someone has to own the day." lede="I have led and coordinated teams, served as a core committee head, and helped take events from a first idea to a full room.">
      <ul className={styles.events}>
        {EVENTS.map((e) => <li key={e} data-reveal>{e}</li>)}
      </ul>
      <ol className={styles.run} data-reveal aria-label="How an idea becomes an event">
        {EXECUTION.map((s, i) => (
          <li key={s.step} style={{ "--i": i } as CSSProperties}><i aria-hidden="true" /><b>{s.step}</b><span>{s.note}</span></li>
        ))}
      </ol>
    </Chapter>
  );
}

export function Research() {
  const [step, setStep] = useState(0);
  const at = (i: number) => {
    const a = (i / RESEARCH.length) * Math.PI * 2 - Math.PI / 2;
    return [Math.round(200 + Math.cos(a) * 128), Math.round(200 + Math.sin(a) * 128)];
  };
  return (
    <Chapter id="research" title="Notes from the workbench." lede="Research and experiments are how I approach technology: meet an unfamiliar problem, understand it, then make something practical from it.">
      <div className={styles.bench}>
        <figure className={styles.figure} data-reveal aria-hidden="true">
          <svg viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="128" className={styles.loop} pathLength="1" />
            {RESEARCH.map((r, i) => {
              const [x, y] = at(i);
              return (
                <g key={r.step} data-on={i === step} onClick={() => setStep(i)} className={styles.point}>
                  <circle cx={x} cy={y} r="26" /><text x={x} y={y + 6}>{i + 1}</text>
                </g>
              );
            })}
            <text x="200" y="194" className={styles.figureName}>{RESEARCH[step].step}</text>
            <text x="200" y="220" className={styles.figureSub}>then round again</text>
          </svg>
          <figcaption>Fig. 1. The loop I work in.</figcaption>
        </figure>
        <ol className={styles.notes}>
          {RESEARCH.map((r, i) => (
            <li key={r.step}>
              <button type="button" aria-pressed={i === step} onClick={() => setStep(i)} onFocus={() => setStep(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setStep(i)}>
                <i>{i + 1}</i><b>{r.step}</b><span>{r.note}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Chapter>
  );
}

export function Learning() {
  return (
    <Chapter id="learning" title="The syllabus never ends." lede="Curiosity set the order: electronics first, then computer applications and artificial intelligence, with practice running alongside.">
      <ol className={styles.timeline}>
        {LEARNING.map((l) => (
          <li key={l.title} data-reveal data-open={l.when === "Next"}>
            <time>{l.when}</time>
            <div>
              <h4>{l.title}</h4>
              <p>{l.where}</p>
              {l.note && <p className={styles.small}>{l.note}</p>}
              {l.href && <a href={l.href}>{l.link}</a>}
            </div>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}

export function Person() {
  return (
    <Chapter id="person" title="What stays when the screen is off." lede="Seven things I try to hold myself to.">
      <dl className={styles.values}>
        {TRAITS.map(([name, line]) => (
          <div key={name} data-reveal><dt>{name}</dt><dd>{line}</dd></div>
        ))}
      </dl>
      <footer className={styles.signoff} data-reveal>
        <p className={styles.sign}>Vishwajeet Nande</p>
        <p>Founder &amp; Product Architect at Inovexia AI Technologies. MCA candidate. BSc Electronics graduate.</p>
        <a href={LINKEDIN} target="_blank" rel="noreferrer">Connect on LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
      </footer>
    </Chapter>
  );
}
