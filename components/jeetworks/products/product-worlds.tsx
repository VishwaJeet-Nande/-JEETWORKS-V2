"use client";

/**
 * Product Worlds: a scroll-driven journey through five products.
 *
 * Desktop with motion: the stage is held with position:sticky (no pin spacers, so no layout jumps)
 * and one scrubbed GSAP timeline moves through the worlds.
 * Phones, short screens and reduced motion: the same markup reads as an ordinary stacked page.
 * The two layouts are chosen in CSS, so nothing reflows after hydration.
 */

import "@fontsource-variable/archivo/wdth.css";
import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import WebGLGuard from "../opening/webgl-guard";
import { PRODUCTS, type Product } from "./data";
import type { WorldSignal } from "./worlds-scene";
import styles from "./product-worlds.module.css";

const WorldsScene = dynamic(() => import("./worlds-scene"), { ssr: false, loading: () => null });

const VISUALS = {
  curion: dynamic(() => import("./visuals/curion"), { ssr: false }),
  field: dynamic(() => import("./visuals/field-sales"), { ssr: false }),
  urban: dynamic(() => import("./visuals/urban-pick"), { ssr: false }),
  acs: dynamic(() => import("./visuals/acs"), { ssr: false }),
  lifelink: dynamic(() => import("./visuals/lifelink"), { ssr: false }),
};

/* keep in step with the media query in product-worlds.module.css */
const CINEMATIC = "(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";

/* timeline units: the heading takes LEAD, each product SPAN, of which TRAVEL is the transition */
const LEAD = 1;
const SPAN = 1.25;
const TRAVEL = 0.6;
/* the outgoing product is gone before the incoming one appears, so their text never overlaps */
const EXIT = TRAVEL * 0.4;
const ENTER = TRAVEL * 0.42;
const TOTAL = LEAD + PRODUCTS.length * SPAN;
const arrival = (i: number) => LEAD + i * SPAN;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const pct = (n: number) => `${n.toFixed(2)}%`;

/* each world opens in its own way */
const REVEALS: ((t: number) => string)[] = [
  // Curion: an iris from the centre of the interface
  (t) => `circle(${pct(t * 125)} at 66% 50%)`,
  // Field Sales: rising audio bars
  (t) => {
    const bars = 14;
    const top = Array.from({ length: bars }, (_, k) => {
      const lag = Math.abs(Math.sin(k * 2.3)) * 0.45;
      const y = 100 - clamp01((t - lag * (1 - t)) / (1 - lag * (1 - t))) * 100;
      return `${pct((k / bars) * 100)} ${pct(y)}, ${pct(((k + 1) / bars) * 100)} ${pct(y)}`;
    });
    return `polygon(${top.join(", ")}, 100% 100%, 0% 100%)`;
  },
  // Urban Pick: a slanted shop shutter drawn across
  (t) => `polygon(${pct(100 - t * 130)} 0%, 100% 0%, 100% 100%, ${pct(130 - t * 130)} 100%)`,
  // ACS: interlocking lanes, like the lattice behind it
  (t) => {
    const lanes = 8;
    const pts: string[] = ["0% 0%"];
    for (let k = 0; k < lanes; k++) {
      const x = pct(clamp01(t * 1.35 - (k % 2) * 0.35) * 100);
      pts.push(`${x} ${pct((k / lanes) * 100)}`, `${x} ${pct(((k + 1) / lanes) * 100)}`);
    }
    pts.push("0% 100%");
    return `polygon(${pts.join(", ")})`;
  },
  // LifeLink: a response radius spreading from the incident
  (t) => `circle(${pct(t * 120)} at 74% 62%)`,
];

function Media({ product, active }: { product: Product; active: boolean }) {
  const media = product.media!;
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (active) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [active]);
  return (
    <div className={styles.media}>
      {media.type === "video" ? (
        <video ref={video} src={media.src} muted loop playsInline preload="metadata" aria-label={media.alt} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.src} alt={media.alt} loading="lazy" />
      )}
    </div>
  );
}

function Name({ text }: { text: string }) {
  return (
    <h3 className={styles.name} aria-label={text} data-long={text.length > 9 || undefined}>
      {text.split(" ").map((word, w) => (
        <span className={styles.word} key={w} aria-hidden="true">
          {Array.from(word, (ch, i) => (
            <span className={styles.mask} key={i}><span data-letter>{ch}</span></span>
          ))}
        </span>
      ))}
    </h3>
  );
}

export default function ProductWorlds({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const [signal] = useState<WorldSignal>(() => ({ stage: 0, pointerX: 0, pointerY: 0, pulse: 0 }));
  const [cinematic, setCinematic] = useState(false);
  const [current, setCurrent] = useState(-1); // cinematic: the product on stage
  const [onScreen, setOnScreen] = useState<number[]>([]); // stacked: products in view
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(CINEMATIC);
    const update = () => setCinematic(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /* load the heavy parts only when the visitor gets close; stop them when they leave */
  useEffect(() => {
    const host = root.current!;
    const approach = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "60% 0px" });
    // the small inset means merely touching the screen edge does not count as visible
    const inView = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "-4px 0px" });
    const worlds = new IntersectionObserver(
      (entries) =>
        setOnScreen((list) => {
          const next = new Set(list);
          entries.forEach((e) => {
            const i = Number((e.target as HTMLElement).dataset.world);
            if (e.isIntersecting) {
              next.add(i);
              (e.target as HTMLElement).dataset.seen = "true";
            } else next.delete(i);
          });
          return [...next];
        }),
      { threshold: 0.12 },
    );
    approach.observe(host);
    inView.observe(host);
    host.querySelectorAll("[data-world]").forEach((el) => worlds.observe(el));

    // tell the page when nothing behind this section can be seen
    let covering = false;
    const check = () => {
      const r = host.getBoundingClientRect();
      const next = r.top <= 0 && r.bottom >= window.innerHeight;
      if (next !== covering) onCoveringChange?.((covering = next));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      approach.disconnect();
      inView.disconnect();
      worlds.disconnect();
      window.removeEventListener("scroll", check);
    };
  }, [onCoveringChange]);

  /* ───────── the scroll story ───────── */
  useEffect(() => {
    const host = root.current!;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(host);

    mm.add(CINEMATIC, () => {
      const q = gsap.utils.selector(host);
      const layers = PRODUCTS.map((_, i) => q(`[data-layer="${i}"]`) as HTMLElement[]);
      /* each world has two layers: [0] its environment, [1] its content, which follows */
      const reveal = PRODUCTS.map(() => [{ t: 0 }, { t: 0 }]);
      const paint = (i: number, layer: number) => {
        const el = layers[i][layer];
        const t = reveal[i][layer].t;
        el.style.clipPath = t >= 0.999 ? "none" : t <= 0.001 ? "inset(0 0 100% 0)" : REVEALS[i](t);
        // an unopened environment is not painted at all; content stays focusable for keyboards
        if (layer === 0) el.style.visibility = t <= 0.001 ? "hidden" : "";
      };
      PRODUCTS.forEach((_, i) => { paint(i, 0); paint(i, 1); });

      let shown = -1;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: q("[data-track]")[0],
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          const time = this.time();
          const next = Math.min(PRODUCTS.length - 1, Math.floor((time - (LEAD - TRAVEL * 0.5)) / SPAN));
          const index = time < LEAD - TRAVEL * 0.5 ? -1 : next;
          if (index !== shown) setCurrent((shown = index));
        },
      });

      // the heading assembles as the section arrives, then flies past the camera
      gsap.fromTo(
        q("[data-title-line]"),
        { yPercent: 115, rotate: 4 },
        {
          yPercent: 0, rotate: 0, stagger: 0.18, ease: "power3.out",
          scrollTrigger: { trigger: host, start: "top 85%", end: "top top", scrub: 0.4 },
        },
      );
      tl.to(q("[data-title]"), { scale: 2.2, opacity: 0, duration: 0.32, ease: "power2.in" }, LEAD - TRAVEL - 0.1);

      PRODUCTS.forEach((_, i) => {
        const start = arrival(i) - TRAVEL;
        const world = `[data-content="${i}"]`;
        const enter = start + ENTER;
        tl.to(signal, { stage: i + 1, duration: TRAVEL, ease: "power1.inOut" }, start)
          .to(reveal[i][0], { t: 1, duration: TRAVEL, ease: "power2.inOut", onUpdate: () => paint(i, 0) }, start)
          .to(reveal[i][1], { t: 1, duration: TRAVEL - ENTER, ease: "power2.out", onUpdate: () => paint(i, 1) }, enter)
          .fromTo(q(`${world} [data-number]`), { yPercent: 60, xPercent: -18, opacity: 0 }, { yPercent: 0, xPercent: 0, opacity: 1, duration: TRAVEL - ENTER, ease: "power3.out" }, enter)
          .fromTo(q(`${world} [data-letter]`), { yPercent: 115, rotate: 9 }, { yPercent: 0, rotate: 0, duration: 0.24, stagger: 0.01, ease: "power3.out" }, enter + 0.03)
          .fromTo(q(`${world} [data-line]`), { clipPath: "inset(0% 100% 0% 0%)", x: -24 }, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.24, stagger: 0.04, ease: "power2.out" }, enter + 0.08)
          .fromTo(q(`${world} [data-visual]`), { rotationY: -38, rotationX: 14, z: -520, xPercent: 24 }, { rotationY: -7, rotationX: 3, z: 0, xPercent: 0, duration: TRAVEL - ENTER + 0.1, ease: "power3.out" }, enter)
          // parallax while the world is held
          .to(q(`${world} [data-visual]`), { rotationY: 5, rotationX: -1.5, y: -18, duration: SPAN - TRAVEL }, arrival(i) + 0.1)
          .fromTo(q(`${world} [data-number]`), { y: 0 }, { y: -10, duration: SPAN - TRAVEL, immediateRender: false }, arrival(i));
        // the previous world falls back as the next one opens over it
        if (i > 0) {
          tl.to(q(`[data-content="${i - 1}"] [data-inner]`), { scale: 0.86, xPercent: -6, opacity: 0, duration: EXIT, ease: "power1.in" }, start);
        }
      });
      tl.to({}, { duration: 0.001 }, TOTAL);

      // widths change when fonts arrive or the opening releases the scrollbar
      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(host);
      return () => {
        ro.disconnect();
        layers.flat().forEach((el) => { el.style.clipPath = ""; el.style.visibility = ""; });
        signal.stage = 0;
        setCurrent(-1);
      };
    });

    return () => mm.revert();
  }, [signal]);

  const goTo = useCallback((i: number) => {
    const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
    const distance = track.offsetHeight - window.innerHeight;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (distance * (arrival(i) + 0.15)) / TOTAL, behavior: "smooth" });
  }, []);

  const pointer = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    signal.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    signal.pointerY = 1 - (e.clientY / window.innerHeight) * 2;
  };

  return (
    <section
      ref={root} id="work" className={styles.root} aria-labelledby="work-title"
      onPointerMove={pointer} onPointerDown={() => (signal.pulse = 1)}
      data-running={visible} style={{ "--total": TOTAL } as CSSProperties}
    >
      <div className={styles.track} data-track>
        <div className={styles.stage}>
          <div className={styles.cosmos} aria-hidden="true">
            {cinematic && near && (
              <WebGLGuard><WorldsScene signal={signal} active={visible} /></WebGLGuard>
            )}
          </div>

          <header className={styles.title} data-title>
            <h2 id="work-title">
              <span className={styles.mask}><span data-title-line>Products with</span></span>{" "}
              <span className={styles.mask}><span data-title-line>purpose</span></span>
            </h2>
            <p>Five systems I&apos;ve built, led and helped bring to life.</p>
          </header>

          {PRODUCTS.map((product, i) => {
            const Visual = VISUALS[product.id];
            const active = visible && (cinematic ? current === i : onScreen.includes(i));
            const load = near && (cinematic ? Math.abs(current - i) <= 1 : true);
            const style = { "--accent": product.accent } as CSSProperties;
            return (
              <article
                key={product.id} className={`${styles.world} ${styles[product.id]}`} style={style}
                data-world={i} data-current={current === i || undefined} aria-label={product.name}
                // keyboard users: focusing something in a world brings that world on stage
                onFocus={() => { if (cinematic && current !== i) goTo(i); }}
              >
                <div className={styles.backdrop} data-layer={i} aria-hidden="true" />
                <div className={styles.content} data-layer={i} data-content={i}>
                  <div className={styles.inner} data-inner>
                    <div className={styles.copy}>
                      <span className={styles.number} data-number aria-hidden="true">0{i + 1}</span>
                      <p className={styles.classification} data-line>{product.classification}</p>
                      <Name text={product.name} />
                      <p className={styles.line} data-line>{product.line}</p>
                      <p className={styles.description} data-line>{product.description}</p>
                      <dl className={styles.facts} data-line>
                        <div><dt>{product.roleLabel}</dt><dd>{product.role}</dd></div>
                        <div><dt>Built with</dt><dd>{product.stack.join(", ")}</dd></div>
                      </dl>
                      <ul className={styles.capabilities} data-line>
                        {product.capabilities.map((c) => <li key={c}>{c}</li>)}
                      </ul>
                      {product.href && (
                        <p data-line>
                          <a className={styles.link} href={product.href} target="_blank" rel="noreferrer">
                            Visit {product.name} <ArrowUpRight size={16} aria-hidden="true" />
                          </a>
                        </p>
                      )}
                    </div>
                    <figure className={styles.visual} data-visual>
                      <div className={styles.frame}>
                        {load && (product.media ? <Media product={product} active={active} /> : <Visual active={active} />)}
                      </div>
                      {!product.media && <figcaption>Interface concept with sample data</figcaption>}
                    </figure>
                  </div>
                </div>
              </article>
            );
          })}

          <nav className={styles.rail} aria-label="Products" data-show={current >= 0}>
            {PRODUCTS.map((p, i) => (
              <button
                key={p.id} type="button" onClick={() => goTo(i)}
                aria-current={current === i ? "step" : undefined}
                style={{ "--accent": p.accent } as CSSProperties}
              >
                <i data-done={current > i || undefined} />
                <span>0{i + 1} {p.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
