"use client";

import "@fontsource-variable/archivo/wdth.css";
import { ArrowUp } from "lucide-react";
import { LINKS } from "../signal/data";
import { EMAIL } from "./validate";
import styles from "./contact.module.css";

const NAV = [["Work", "#work"], ["About", "#about"], ["Engineering", "#engineering"], ["Credentials", "#credentials"], ["Contact", "#contact"]];
const SOCIAL = [["LinkedIn", LINKS.linkedin], ["GitHub", LINKS.github], ["Curion AI", "https://curionai.in"], ["Email", `mailto:${EMAIL}`]];

const toTop = () => {
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "instant" });
  document.querySelector<HTMLElement>('a[aria-label="JEETWORKS home"]')?.focus({ preventScroll: true });
};

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.footTop}>
          <nav aria-label="Footer">
            {NAV.map(([name, href]) => <a key={href} href={href}>{name}</a>)}
          </nav>
          <nav aria-label="Elsewhere">
            {SOCIAL.map(([name, href]) => (
              <a key={name} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{name}</a>
            ))}
          </nav>
          <button type="button" className={styles.top} onClick={toTop}>
            <span><ArrowUp size={18} aria-hidden="true" /></span>Back to top
          </button>
        </div>
        <a className={styles.wordmark} href="#home" aria-label="JEETWORKS home">JEETWORKS</a>
        <div className={styles.fine}>
          <span>Designed and engineered by Vishwajeet Nande</span>
          <span suppressHydrationWarning>© {new Date().getFullYear()} JEETWORKS</span>
        </div>
      </div>
    </footer>
  );
}
