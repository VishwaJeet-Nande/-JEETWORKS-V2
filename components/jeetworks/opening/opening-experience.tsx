"use client";

/**
 * "The Intelligence Awakens": the opening sequence and the hero it resolves into.
 * One GSAP timeline drives both the DOM and the WebGL scene, so skipping and
 * reduced motion land on exactly the same final frame.
 * The intro plays on every full page load; nothing is remembered between loads.
 */

import "@fontsource-variable/archivo/wdth.css";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, RotateCcw } from "lucide-react";
import { gsap } from "gsap";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createSignal, finalSignal } from "./signal";
import { hasWebGL, SceneBoundary } from "./webgl-guard";
import styles from "./opening.module.css";

const GatewayScene = dynamic(() => import("./gateway-scene"), { ssr: false, loading: () => null });

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function Letters({ word }: { word: string }) {
  return (
    <span className={styles.word} aria-hidden="true">
      {Array.from(word, (ch, i) => (
        <span className={styles.letterMask} key={i}><span className={styles.letter} data-letter>{ch}</span></span>
      ))}
    </span>
  );
}

export default function OpeningExperience({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [signal] = useState(createSignal);
  const [phase, setPhase] = useState<"boot" | "playing" | "ready">("boot");
  const [stage, setStage] = useState("Signal detected");
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const [run, setRun] = useState(0); // bumping this replays the intro

  const sceneFailed = useCallback(() => setWebgl(false), []);

  /** The gateway follows the portrait, so measure it whenever the portrait moves. */
  const measure = useCallback(() => {
    const host = root.current;
    const box = host?.querySelector<HTMLElement>("[data-portrait]");
    if (!host || !box) return;
    const h = host.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const scrollShift = Number(box.dataset.shift ?? 0);
    signal.anchorX = b.left - h.left + b.width * 0.49;
    signal.anchorY = b.top - h.top - scrollShift + b.height * 0.36;
    signal.radius = Math.min(b.width * (window.innerWidth < 900 ? 0.44 : 0.4), h.height * 0.36);
  }, [signal]);

  useEffect(() => { setWebgl(hasWebGL()); }, []);

  /* every load starts at the top, so a refresh never lands mid-page with the intro above it */
  useIsoLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  /* ───────── the sequence ───────── */
  useIsoLayoutEffect(() => {
    const host = root.current!;
    const q = gsap.utils.selector(host);
    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduced);
    measure();

    if (reduced) {
      Object.assign(signal, finalSignal, { playing: false });
      setPhase("ready");
      return;
    }

    window.scrollTo({ top: 0, behavior: "instant" });
    html.dataset.jwIntro = "playing";
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    Object.assign(signal, createSignal(), { playing: true, anchorX: signal.anchorX, anchorY: signal.anchorY, radius: signal.radius });

    const release = () => {
      delete html.dataset.jwIntro;
      html.style.overflow = previousOverflow;
    };

    const ctx = gsap.context(() => {
      const portrait = q("[data-portrait]")[0] as HTMLElement;
      // distance from the portrait's resting place to the centre of the screen
      const toCentre = () => host.clientWidth / 2 - (portrait.offsetLeft + portrait.offsetWidth / 2);

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onUpdate: measure,
        onComplete: () => {
          signal.playing = false;
          signal.pulse = 0;
          release();
          measure();
          setPhase("ready");
        },
      });

      tl.set(portrait, { x: toCentre }, 0)
        // 1 · the void
        .to(signal, { spark: 1, duration: 1.1, ease: "power2.in" }, 0.15)
        .fromTo(q("[data-readout]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.4)
        .fromTo(q("[data-progress]"), { scaleX: 0 }, { scaleX: 1, duration: 8.2, ease: "none" }, 0)
        // 2 · system initialisation
        .call(setStage, ["Initialising gateway"], 1.35)
        .to(signal, { portal: 1, duration: 2.4, ease: "power2.inOut" }, 1.35)
        // 3 · intelligence convergence
        .call(setStage, ["Converging intelligence"], 2.9)
        .to(signal, { fragments: 1, duration: 1.8, ease: "none" }, 2.8)
        .to(signal, { converge: 1, duration: 1.5, ease: "power2.inOut" }, 4.3)
        // 4 · identity reveal
        .call(setStage, ["Resolving identity"], 5)
        .to(signal, { reveal: 1, duration: 0.8, ease: "power2.inOut" }, 5.05)
        .fromTo(signal, { pulse: 1 }, { pulse: 0, duration: 1.3, ease: "power2.out", immediateRender: false }, 5.15)
        .fromTo(q("[data-aperture]"), { clipPath: "inset(49.8% 50% 49.8% 50%)" }, { clipPath: "inset(49.8% 0% 49.8% 0%)", duration: 0.35, ease: "power2.in" }, 4.95)
        .to(q("[data-aperture]"), { clipPath: "inset(-12% -12% 0% -12%)", duration: 0.8, ease: "expo.inOut" }, 5.3)
        .fromTo(q("[data-holo]"), { opacity: 1 }, { opacity: 0, duration: 0.3 }, 6.75)
        .fromTo(q("[data-true]"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.05, ease: "power2.inOut" }, 5.75)
        .fromTo(q("[data-scan]"), { top: "0%", autoAlpha: 1 }, { top: "100%", duration: 1.05, ease: "power2.inOut" }, 5.75)
        .to(q("[data-scan]"), { autoAlpha: 0, duration: 0.25 }, 6.7)
        .fromTo(q("[data-glow]"), { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 1.2 }, 6.1)
        .fromTo(portrait, { scale: 1.09 }, { scale: 1, duration: 2.6, transformOrigin: "50% 100%" }, 5.1)
        // 5 · name reveal: the portrait steps aside and the hero composes itself
        .to(portrait, { x: 0, duration: 1.3, ease: "power3.inOut" }, 6.85)
        .to(signal, { settle: 1, duration: 1.3, ease: "power3.inOut" }, 6.85)
        .fromTo(q("[data-letter]"), { yPercent: 112 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.035 }, 7.15)
        .fromTo(q("[data-rise]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 }, 7.65)
        .to(q("[data-readout]"), { autoAlpha: 0, duration: 0.4 }, 7.9);

      timeline.current = tl;
    }, host);
    setPhase("playing");

    return () => {
      timeline.current = null;
      ctx.revert();
      release();
    };
  }, [run, signal, measure]);

  const skip = useCallback(() => { timeline.current?.progress(1); }, []);

  const replay = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setStage("Signal detected");
    setRun((n) => n + 1);
  };

  /* any intent to move on also skips: Escape, wheel, swipe */
  useEffect(() => {
    if (phase !== "playing") return;
    let touchY = 0;
    const key = (e: KeyboardEvent) => { if (["Escape", "PageDown", "ArrowDown", "End"].includes(e.key)) { e.preventDefault(); skip(); } };
    const wheel = (e: WheelEvent) => { if (e.deltaY > 12) skip(); };
    const start = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
    const move = (e: TouchEvent) => { if (touchY - e.touches[0].clientY > 40) skip(); };
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
    };
  }, [phase, skip]);

  /* resize, scroll hand-off, pointer parallax, off-screen pausing */
  useEffect(() => {
    const host = root.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / host.offsetHeight));
      signal.scroll = reduced ? 0 : p;
      host.style.setProperty("--scroll", String(signal.scroll));
      const portrait = host.querySelector<HTMLElement>("[data-portrait]");
      if (portrait) portrait.dataset.shift = String(signal.scroll * 90);
      onCoveringChange?.(window.scrollY < 8);
    };
    const onScroll = () => { raf ||= requestAnimationFrame(apply); };
    const onPointer = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse") return;
      signal.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      signal.pointerY = 1 - (e.clientY / window.innerHeight) * 2;
      host.style.setProperty("--px", signal.pointerX.toFixed(3));
      host.style.setProperty("--py", signal.pointerY.toFixed(3));
    };
    const onResize = () => { timeline.current?.invalidate(); measure(); apply(); };
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    const ro = new ResizeObserver(onResize);
    io.observe(host);
    ro.observe(host);
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [signal, measure, onCoveringChange]);

  return (
    <section ref={root} id="home" className={styles.root} data-phase={phase} aria-label="Introduction">
      <noscript><style>{`.${styles.root} [data-hide]{opacity:1!important;visibility:visible!important}`}</style></noscript>

      <div className={styles.stage} aria-hidden="true">
        {webgl === false && (
          <div className={styles.fallback}><i /><i /><i /></div>
        )}
        {webgl && (
          <SceneBoundary onError={sceneFailed}>
            <GatewayScene signal={signal} active={visible} still={still} onLost={sceneFailed} />
          </SceneBoundary>
        )}
      </div>

      <div className={styles.portrait} data-portrait data-hide>
        <div className={styles.parallax}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.glow} data-glow src="/images/founder/founder-glow.webp" alt="" aria-hidden="true" />
          <div className={styles.aperture} data-aperture>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.holo} data-holo src="/images/founder/founder-cutout.webp" alt="" aria-hidden="true" />
            {/* served as-is so the face is never re-compressed */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.photo} data-true src="/images/founder/founder-cutout.webp"
              alt="Vishwajeet Nande, smiling, wearing glasses and a black JEETWORKS sweater"
              width={1030} height={1010} fetchPriority="high"
            />
            <span className={styles.scan} data-scan aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className={styles.shade} aria-hidden="true" />

      <div className={styles.copy} data-hide>
        <h1 className={styles.name} aria-label="Vishwajeet Nande">
          <Letters word="VISHWAJEET" />
          <Letters word="NANDE" />
        </h1>
        <p className={styles.role} data-rise>Founder &amp; Product Architect</p>
        <p className={styles.statement} data-rise>
          Building Intelligent Products.<br />Engineering Applied Intelligence.
        </p>
        <div className={styles.actions} data-rise>
          <a className={styles.primary} href="#work">Explore my work <ArrowUpRight size={16} aria-hidden="true" /></a>
          <a className={styles.secondary} href="/resume/Vishwajeet-Nande-Resume.pdf" target="_blank" rel="noreferrer">View resume</a>
        </div>
      </div>

      <div className={styles.footer} data-hide>
        <p data-rise>AI engineer. Based in India, working globally.</p>
        <div data-rise>
          <button type="button" className={styles.replay} onClick={replay} hidden={still}>
            <RotateCcw size={13} aria-hidden="true" /> Replay intro
          </button>
          <a href="#work" className={styles.down} aria-label="Scroll to selected work"><ArrowDown size={16} /></a>
        </div>
      </div>

      {phase === "playing" && (
        <>
          <div className={styles.brand} aria-hidden="true">JEETWORKS</div>
          <button type="button" className={styles.skip} onClick={skip}>Skip intro</button>
        </>
      )}
      <div className={styles.readout} data-readout aria-hidden="true">
        <span>{stage}</span>
        <i><b data-progress /></i>
      </div>
    </section>
  );
}
