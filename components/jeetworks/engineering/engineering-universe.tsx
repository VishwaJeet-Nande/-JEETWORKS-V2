"use client";

/**
 * The Engineering Universe: every technology on one map, grouped as five constellations.
 * Every name is readable without interaction. Hover, focus or tap a name to trace what it
 * connects to; choose a domain to bring its constellation forward.
 *
 * Wide screens (at least 1080 x 560) get the map. Everything else gets the same names,
 * grouped by domain, as an ordinary page.
 */

import "@fontsource-variable/archivo/wdth.css";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { DOMAINS, LINKS, type Domain } from "./data";
import ParticleField from "./particle-field";
import Philosophy from "./philosophy";
import styles from "./engineering.module.css";

/* keep in step with the media query in engineering.module.css */
const MAP = "(min-width: 1080px) and (min-height: 560px)";

const related = (name: string) =>
  new Set(LINKS.flatMap(([a, b]) => (a === name ? [b] : b === name ? [a] : [])));

type Point = { x: number; y: number; flip: boolean; name: string; domain: Domain };

/** Where each name goes: its own place on the map, or a large ring when its domain is chosen. */
function place(focus: string | null): Point[] {
  return DOMAINS.flatMap((domain) =>
    domain.skills.map(([name, x, y], i) => {
      if (focus !== domain.id) return { x: Math.abs(x), y, flip: x < 0, name, domain };
      const n = domain.skills.length;
      const right = Math.ceil(n / 2);
      const onRight = i < right;
      const side = onRight ? right : n - right;
      const t = side === 1 ? 0.5 : (onRight ? i : n - 1 - i) / (side - 1);
      const bow = Math.sin(t * Math.PI) * 9;
      return { x: onRight ? 66 + bow : 34 - bow, y: 16 + t * 68, flip: !onRight, name, domain };
    }),
  );
}

export default function EngineeringUniverse({ onCoveringChange }: { onCoveringChange?: (covering: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);

  const active = hovered ?? pinned;
  const near = useMemo(() => (active ? related(active) : null), [active]);
  const points = useMemo(() => place(focus), [focus]);

  /* one line per relationship, between the closest pair when a name appears twice */
  const lines = useMemo(() => {
    const shown = focus ? points.filter((p) => p.domain.id === focus) : points;
    return LINKS.flatMap(([a, b]) => {
      let best: [Point, Point] | null = null;
      let distance = Infinity;
      for (const p of shown.filter((s) => s.name === a))
        for (const q of shown.filter((s) => s.name === b)) {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < distance) { distance = d; best = [p, q]; }
        }
      return best ? [{ a, b, p: best[0], q: best[1] }] : [];
    });
  }, [points, focus]);

  /* switching to a small screen drops the desktop-only domain view */
  useEffect(() => {
    const wide = window.matchMedia(MAP);
    const change = () => { if (!wide.matches) setFocus(null); };
    wide.addEventListener("change", change);
    return () => wide.removeEventListener("change", change);
  }, []);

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
    /* constellations draw themselves on first arrival; ambient motion rests off screen */
    const observer = new IntersectionObserver(
      ([e]) => {
        host.dataset.onscreen = String(e.isIntersecting);
        if (e.isIntersecting) host.dataset.lit = "true";
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(host);
    return () => { window.removeEventListener("scroll", check); observer.disconnect(); };
  }, [onCoveringChange]);

  const choose = (id: string | null) => {
    setPinned(null);
    setHovered(null);
    setFocus(id);
    // on small screens the buttons jump to the group instead
    if (id && !window.matchMedia(MAP).matches) {
      setFocus(null);
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(`domain-${id}`)?.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
    }
  };

  return (
    <section
      ref={root} id="engineering" className={styles.root} aria-labelledby="engineering-title"
      onKeyDown={(e) => { if (e.key === "Escape") { setPinned(null); setFocus(null); } }}
    >
      <div className={styles.universe}>
        <ParticleField />
        <header className={styles.head}>
          <h2 id="engineering-title">Engineering Universe</h2>
          <p>Working across the product lifecycle, from model orchestration and data systems to interfaces and deployment.</p>
        </header>

        <div className={styles.filters} role="group" aria-label="Show a domain">
          <button type="button" aria-pressed={focus === null} onClick={() => choose(null)}>Whole universe</button>
          {DOMAINS.map((d) => (
            <button key={d.id} type="button" aria-pressed={focus === d.id} style={{ "--c": d.colour } as CSSProperties}
              onClick={() => choose(focus === d.id ? null : d.id)}>
              <i />{d.short}
            </button>
          ))}
        </div>

        <div className={styles.stage} data-focus={focus ?? "all"} data-tracing={Boolean(active)}
          onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) setPinned(null); }}>
          <div className={styles.orbits} aria-hidden="true"><i><b /></i><i><b /></i><i><b /></i></div>

          <svg key={focus ?? "all"} className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {lines.map(({ a, b, p, q }, i) => {
              const on = active === a || active === b;
              return (
                <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} data-on={on}
                  data-cross={p.domain.id !== q.domain.id}
                  style={{ stroke: on ? (active === a ? p : q).domain.colour : p.domain.colour, "--d": `${(i % 12) * 70}ms` } as CSSProperties} />
              );
            })}
          </svg>

          {DOMAINS.map((domain) => (
            <div key={domain.id} id={`domain-${domain.id}`} className={styles.domain} style={{ "--c": domain.colour } as CSSProperties}>
              <h3 className={styles.domainName} data-side={domain.title[0] < 0 ? "right" : domain.id === "ai" ? "middle" : "left"}
                data-hidden={focus !== null && focus !== domain.id} data-chosen={focus === domain.id}
                style={{
                  "--x": focus === domain.id ? 50 : Math.abs(domain.title[0]),
                  "--y": focus === domain.id ? 50 : domain.title[1],
                } as CSSProperties}>
                {domain.name}
              </h3>
              <ul>
                {points.filter((p) => p.domain.id === domain.id).map((p, i) => {
                  const hidden = focus !== null && focus !== domain.id;
                  const state = !active ? "idle" : p.name === active ? "active" : near!.has(p.name) ? "near" : "far";
                  return (
                    <li key={p.name}>
                      <button
                        type="button" className={styles.node} data-state={state} data-flip={p.flip} data-hidden={hidden}
                        tabIndex={hidden ? -1 : 0} aria-pressed={pinned === p.name}
                        style={{ "--x": p.x, "--y": p.y, "--i": i } as CSSProperties}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(p.name)}
                        onPointerLeave={() => setHovered(null)}
                        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHovered(p.name)}
                        onBlur={() => setHovered(null)}
                        onClick={() => setPinned((v) => (v === p.name ? null : p.name))}
                      >
                        <i aria-hidden="true" /><span>{p.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <p className={styles.readout} aria-live="polite">
          {active
            ? <><b>{active}</b> connects to {[...near!].join(", ")}</>
            : "Point at or select any technology to trace what it connects to."}
        </p>
      </div>

      <Philosophy />
    </section>
  );
}
