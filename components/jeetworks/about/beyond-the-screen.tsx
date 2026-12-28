"use client";

/**
 * Beyond the Screen: a cover spread with the opening's portrait, then five chapters.
 * No canvas or WebGL. Motion is two CSS variables on scroll and pointer, and one-time reveals.
 */

import "@fontsource-variable/archivo/wdth.css";
import { useEffect, useRef, useState } from "react";
import { Esports, Leadership, Learning, Person, Research } from "./chapters";
import { CHAPTERS, PORTRAIT } from "./data";
import styles from "./about.module.css";

const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
  e.preventDefault();
  const el = document.getElementById(`beyond-${id}`)!;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
  el.querySelector<HTMLElement>("h3")?.setAttribute("tabindex", "-1");
  el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
};

export default function BeyondTheScreen({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>(CHAPTERS[0].id);

  useEffect(() => {
    const host = root.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let covering = false, frame = 0;

    const update = () => {
      frame = 0;
      const r = host.getBoundingClientRect();
      const next = r.top <= 0 && r.bottom >= window.innerHeight;
      if (next !== covering) onCoveringChange?.((covering = next));
      const c = cover.current!.getBoundingClientRect();
      if (motion.matches && c.bottom > 0 && c.top < window.innerHeight)
        cover.current!.style.setProperty("--scroll", Math.min(1, Math.max(0, -c.top / c.height)).toFixed(3));
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    const active = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent((e.target as HTMLElement).dataset.chapter!)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    host.querySelectorAll("[data-chapter]").forEach((el) => active.observe(el));

    /* content is visible by default; only what is still below the fold is held back for a reveal */
    const reveals = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        (e.target as HTMLElement).dataset.reveal = "in";
        reveals.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    if (motion.matches) {
      host.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight) el.dataset.reveal = "out";
        reveals.observe(el);
      });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      active.disconnect();
      reveals.disconnect();
    };
  }, [onCoveringChange]);

  /* keep the current chapter in view in the bar on narrow screens */
  useEffect(() => {
    const nav = bar.current!;
    const link = nav.querySelector<HTMLElement>('[aria-current="true"]');
    if (link) nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
  }, [current]);

  const look = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cover.current!.style.setProperty("--look", (e.clientX / window.innerWidth - 0.5).toFixed(3));
  };

  return (
    <section ref={root} id="about" className={styles.root} aria-labelledby="beyond-title">
      <div ref={cover} className={styles.cover} onPointerMove={look}>
        <h2 id="beyond-title" className={styles.masthead}><span>Beyond</span> <span>the Screen</span></h2>
        {/* served as-is, so the portrait is exactly the one in the opening */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.portrait} {...PORTRAIT} loading="lazy" decoding="async"
          alt="Vishwajeet Nande, smiling, wearing glasses and a black JEETWORKS sweater" />
        <div className={styles.intro}>
          <p className={styles.headline}>There’s more to me than what I build.</p>
          <p>I’m Vishwajeet Nande, an engineer, entrepreneur, esports enthusiast and lifelong learner. I enjoy exploring ideas, bringing people together and turning curiosity into something meaningful.</p>
        </div>
        <ol className={styles.contents} aria-label="Chapters">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}><a href={`#beyond-${c.id}`} onClick={(e) => jump(e, c.id)}><i>{i + 1}</i>{c.short}</a></li>
          ))}
        </ol>
      </div>

      <div className={styles.book}>
        <nav ref={bar} className={styles.bar} aria-label="Beyond the Screen chapters">
          {CHAPTERS.map((c, i) => (
            <a key={c.id} href={`#beyond-${c.id}`} aria-current={current === c.id} onClick={(e) => jump(e, c.id)}>
              <i>{i + 1}</i>{c.short}
            </a>
          ))}
        </nav>
        <Esports />
        <Leadership />
        <Research />
        <Learning />
        <Person />
      </div>
    </section>
  );
}
