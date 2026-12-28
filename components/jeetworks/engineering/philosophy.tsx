"use client";

/** Five principles. Each one lights its layer in the stack as it reaches the middle of the screen. */

import { useEffect, useRef, useState } from "react";
import { PRINCIPLES } from "./data";
import styles from "./engineering.module.css";

export default function Philosophy() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      }),
      { rootMargin: "-49% 0px -49% 0px" },
    );
    list.current!.querySelectorAll("li").forEach((li) => observer.observe(li));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.philosophy}>
      <h3 className={styles.philosophyTitle}>How I engineer</h3>
      <div className={styles.columns}>
        <div className={styles.stackWrap} aria-hidden="true">
          <div className={styles.stack}>
            {PRINCIPLES.map((p, i) => (
              <div key={p.layer} className={styles.layer} data-on={i === active} data-past={i < active}
                style={{ translate: `0 0 ${(PRINCIPLES.length - 1 - i) * 52 + (i < active ? 74 : i === active ? 22 : 0)}px` }}>
                <span>{p.layer}</span>
              </div>
            ))}
          </div>
        </div>
        <ol ref={list} className={styles.principles}>
          {PRINCIPLES.map((p, i) => (
            <li key={p.line} data-i={i} data-on={i === active}><p>{p.line}</p></li>
          ))}
        </ol>
      </div>
    </div>
  );
}
