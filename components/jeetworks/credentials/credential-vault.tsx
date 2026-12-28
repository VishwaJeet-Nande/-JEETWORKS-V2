"use client";

import VaultAtmosphere from "./vault-atmosphere";

/**
 * The Credential Vault.
 * A steel door opens on scroll, four featured certificates stack like archive plates,
 * then the extended archive. No WebGL: depth comes from CSS transforms and one GSAP timeline.
 * Phones, short screens and reduced motion get the same content as an ordinary page.
 */

import "@fontsource-variable/archivo/wdth.css";
import { ArrowUpRight, Maximize2, Plus } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import CertificateViewer from "./certificate-viewer";
import { ALL, ARCHIVE, FEATURED, numberOf, type Credential } from "./data";
import styles from "./credential-vault.module.css";

/* keep in step with the media query in credential-vault.module.css */
const CINEMATIC = "(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

/** Pointer-following tilt and sheen for a mounted certificate (mouse only). */
function follow(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
  el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
}
const settle = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};

function Verify({ item }: { item: Credential }) {
  if (!item.verify) return null;
  return (
    <a className={styles.verify} href={item.verify} target="_blank" rel="noreferrer">
      Verify credential <ArrowUpRight size={14} aria-hidden="true" />
      <span className={styles.srOnly}> from {item.issuer}, opens in a new tab</span>
    </a>
  );
}

function Door({ side }: { side: "left" | "right" }) {
  return (
    <div className={`${styles.door} ${styles[side]}`} data-door={side}>
      <div className={styles.plate} />
      {/* each half carries the same full wheel, clipped at the seam, so it reads as one until it parts */}
      <div className={styles.wheel} data-wheel>
        <i className={styles.rim} /><i className={styles.ticks} /><i className={styles.inner} />
        {[0, 60, 120].map((a) => <i key={a} className={styles.spoke} style={{ rotate: `${a}deg` }} />)}
        <i className={styles.hub}>J</i>
      </div>
      {[18, 34, 66, 82].map((y) => <i key={y} className={styles.bolt} data-bolt style={{ top: `${y}%` }} />)}
    </div>
  );
}

export default function CredentialVault({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);

  const examine = useCallback((id: string) => setSeen((s) => (s.includes(id) ? s : [...s, id])), []);
  const open = useCallback((id: string) => { examine(id); setOpenId(id); }, [examine]);
  const change = useCallback((id: string) => { examine(id); setOpenId(id); }, [examine]);
  const close = useCallback(() => setOpenId(null), []);

  /* a credential counts as explored once it has been properly in view */
  useEffect(() => {
    const host = root.current!;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        el.dataset.shown = "true";
        // archive records with a certificate count when opened; records without one, when read
        if (el.dataset.count) examine(el.dataset.count);
      }),
      { threshold: 0.6 },
    );
    host.querySelectorAll("[data-credential]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [examine]);

  useEffect(() => {
    const host = root.current!;
    let covering = false;
    const check = () => {
      const r = host.getBoundingClientRect();
      const next = r.top <= 0 && r.bottom >= window.innerHeight;
      if (next !== covering) onCoveringChange?.((covering = next));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [onCoveringChange]);

  useEffect(() => {
    const host = root.current!;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(host);

    mm.add(CINEMATIC, () => {
      const q = gsap.utils.selector(host);
      const vault = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: q("[data-entrance]")[0], start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
      vault
        .to(q("[data-wheel]"), { rotate: 210, duration: 0.42, ease: "power2.inOut" }, 0)
        .to(q(`[data-door="left"] [data-bolt]`), { x: -46, duration: 0.12, stagger: 0.015 }, 0.3)
        .to(q(`[data-door="right"] [data-bolt]`), { x: 46, duration: 0.12, stagger: 0.015 }, 0.3)
        .to(q("[data-seam]"), { opacity: 1, scaleX: 9, duration: 0.14 }, 0.36)
        .to(q("[data-seam]"), { opacity: 0, duration: 0.1 }, 0.52)
        .to(q(`[data-door="left"]`), { xPercent: -101, duration: 0.38, ease: "power2.inOut" }, 0.48)
        .to(q(`[data-door="right"]`), { xPercent: 101, duration: 0.38, ease: "power2.inOut" }, 0.48)
        .fromTo(q("[data-title]"), { scale: 0.82, filter: "brightness(0.3)" }, { scale: 1, filter: "brightness(1)", duration: 0.42, ease: "power2.out" }, 0.52)
        .to({}, { duration: 0.12 });

      // each plate recedes as the next one slides over it
      const plates = q("[data-plate]") as HTMLElement[];
      plates.forEach((plate, i) => {
        const next = plates[i + 1];
        if (!next) return;
        gsap.to(plate.querySelector("[data-surface]"), {
          scale: 0.9, opacity: 0.18, ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        });
      });
    });

    return () => mm.revert();
  }, []);

  const jump = (item: Credential) => {
    const isArchive = ARCHIVE.some((a) => a.id === item.id);
    if (isArchive) setExpanded(true);
    window.setTimeout(() => {
      const el = document.getElementById(`credential-${item.id}`)!;
      const smooth: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      el.scrollIntoView({ behavior: smooth, block: isArchive ? "center" : "start" });
    }, isArchive && !expanded ? 750 : 0);
  };

  return (
    <section ref={root} id="credentials" className={styles.root} aria-labelledby="vault-title">
      <VaultAtmosphere />
      {/* ───────── entrance ───────── */}
      <div className={styles.entrance} data-entrance>
        <div className={styles.entranceStage}>
          <div className={styles.title} data-title>
            <h2 id="vault-title"><span>The Credential</span> <span>Vault</span></h2>
            <p>Proof of continuous learning, engineering depth and execution.</p>
          </div>
          <div className={styles.doors} aria-hidden="true">
            <Door side="left" />
            <Door side="right" />
            <i className={styles.seam} data-seam />
          </div>
        </div>
      </div>

      {/* the progress bar sticks only within this wrapper, so it never covers the vault door */}
      <div>
      {/* ───────── featured ───────── */}
      <ol className={styles.plates}>
        {FEATURED.map((item, i) => {
          const cert = item.certificate!;
          return (
            <li key={item.id} id={`credential-${item.id}`} className={styles.slot} data-plate>
              <article className={`${styles.featured} ${i % 2 ? styles.flip : ""}`} data-surface data-credential data-count={item.id}>
                <div className={styles.details}>
                  <span className={styles.number} aria-hidden="true">{numberOf(item.id)}</span>
                  <p className={styles.issuer}>{item.issuer}</p>
                  <h3>{item.title}</h3>
                  <p className={styles.kind}>{item.kind}<span>{item.date}</span></p>
                  {item.summary && <p className={styles.summary}>{item.summary}</p>}
                  {item.facts && (
                    <dl className={styles.facts}>
                      {item.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                    </dl>
                  )}
                  <div className={styles.actions}>
                    <button type="button" className={styles.inspect} onClick={() => open(item.id)}>
                      Inspect certificate <Maximize2 size={14} aria-hidden="true" />
                    </button>
                    <Verify item={item} />
                  </div>
                </div>
                <div className={styles.case}>
                  <button
                    type="button" className={styles.mount} onClick={() => open(item.id)}
                    onPointerMove={follow} onPointerLeave={settle}
                    aria-label={`Open ${item.title} certificate full screen`}
                    style={{ "--ratio": cert.width / cert.height } as CSSProperties}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cert.full} width={cert.width} height={cert.height} alt="" loading="lazy" decoding="async" />
                    <i className={styles.sheen} />
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      {/* ───────── extended archive ───────── */}
      <div className={styles.archive}>
        <div className={styles.archiveHead}>
          <h3>The Extended Archive</h3>
          <button type="button" aria-expanded={expanded} aria-controls="archive-list" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Close the archive" : `Open the archive (${ARCHIVE.length} records)`}
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
        <div id="archive-list" className={styles.drawers} data-open={expanded} inert={!expanded}>
          <ol>
            {ARCHIVE.map((item, i) => (
              <li
                key={item.id} id={`credential-${item.id}`} className={styles.drawer}
                data-credential data-count={item.certificate ? undefined : item.id}
                style={{ "--i": i } as CSSProperties}
              >
                <span className={styles.index}>{numberOf(item.id)}</span>
                <div className={styles.record}>
                  <p>{item.issuer}</p>
                  <h4>{item.title}</h4>
                  <small>
                    {item.kind}, {item.date}
                    {item.facts?.map(([k, v]) => `. ${k}: ${v}`)}
                  </small>
                  {item.summary && <small>{item.summary}</small>}
                  <Verify item={item} />
                </div>
                {item.certificate ? (
                  <button type="button" className={styles.thumb} onClick={() => open(item.id)} aria-label={`Open ${item.title} certificate full screen`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.certificate.preview} width={item.certificate.width} height={item.certificate.height} alt="" loading="lazy" />
                  </button>
                ) : (
                  <span className={styles.noFile}>No certificate file</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* ───────── progress ───────── */}
      <div className={styles.progress}>
        <p role="status">
          {seen.length === ALL.length ? "Whole collection explored" : `${seen.length} of ${ALL.length} explored`}
        </p>
        <div>
          {ALL.map((item) => (
            <button
              key={item.id} type="button" onClick={() => jump(item)} data-seen={seen.includes(item.id)}
              aria-label={`Go to ${item.title}${seen.includes(item.id) ? ", explored" : ""}`} title={`${item.issuer}: ${item.title}`}
            >
              <i />
            </button>
          ))}
        </div>
      </div>

      </div>

      <CertificateViewer openId={openId} onChange={change} onClose={close} />
    </section>
  );
}
