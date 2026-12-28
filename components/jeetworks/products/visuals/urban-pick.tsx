"use client";

/**
 * The Urban Pick: a storefront composition. The objects are abstract stand-ins on purpose;
 * no products or prices are invented. Set `media` in data.ts to show the real store.
 */

import type { CSSProperties } from "react";
import { useCycle, type VisualProps } from "./shared";
import s from "./visuals.module.css";

const LOOKS = [
  { name: "Look one", form: "vessel", colors: ["#f2cfa6", "#8d4f63"] },
  { name: "Look two", form: "sphere", colors: ["#cdbcff", "#4a2b8c"] },
  { name: "Look three", form: "arch", colors: ["#f0a6a0", "#5e2444"] },
] as const;

export default function UrbanPickVisual({ active }: VisualProps) {
  const [look, choose] = useCycle(active, LOOKS.length, 3600);

  return (
    <div className={`${s.app} ${s.store}`} data-active={active}>
      <div className={s.bar}>
        <b className={s.wordmark}>The Urban Pick</b>
        <span className={s.cart}>Storefront on Shopify</span>
      </div>

      <div className={s.window}>
        {LOOKS.map((x, i) => {
          const slot = (i - look + LOOKS.length) % LOOKS.length; // 0 centre, 1 right, 2 left
          return (
            <button
              type="button" key={x.name} className={s.display} data-slot={slot}
              aria-label={`Show ${x.name}`} aria-pressed={slot === 0} onClick={() => choose(i)}
              style={{ "--a": x.colors[0], "--b": x.colors[1] } as CSSProperties}
            >
              <span className={s[x.form]} />
              <span className={s.plinth} />
            </button>
          );
        })}
      </div>

      <div className={s.shelf}>
        {LOOKS.map((x, i) => (
          <button type="button" key={x.name} aria-pressed={i === look} onClick={() => choose(i)} style={{ "--a": x.colors[0], "--b": x.colors[1] } as CSSProperties}>
            <i /> {x.name}
          </button>
        ))}
      </div>
    </div>
  );
}
