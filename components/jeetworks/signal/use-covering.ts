import { useEffect, type RefObject } from "react";

/** Reports when a section fills the screen (so the background scene can rest), and marks it on or off screen. */
export function useCovering(ref: RefObject<HTMLElement | null>, onCoveringChange?: (covering: boolean) => void) {
  useEffect(() => {
    const host = ref.current!;
    let covering = false;
    const check = () => {
      const r = host.getBoundingClientRect();
      const next = r.top <= 0 && r.bottom >= window.innerHeight;
      if (next !== covering) onCoveringChange?.((covering = next));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    const seen = new IntersectionObserver(([e]) => {
      host.dataset.onscreen = String(e.isIntersecting);
      if (e.isIntersecting) host.dataset.lit = "true";
    }, { rootMargin: "0px 0px -12% 0px" });
    seen.observe(host);
    return () => {
      window.removeEventListener("scroll", check);
      seen.disconnect();
      if (covering) onCoveringChange?.(false);
    };
  }, [ref, onCoveringChange]);
}
