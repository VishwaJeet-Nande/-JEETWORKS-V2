"use client";

/**
 * Drifting particle network on a single 2D canvas (no WebGL).
 * About 30 frames a second, only while on screen; a still frame for reduced motion.
 */

import { useEffect, useRef } from "react";
import styles from "./engineering.module.css";

export default function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -9999, y: -9999 };
    let w = 0, h = 0, frame = 0, last = 0, visible = false;
    let dots: { x: number; y: number; vx: number; vy: number; z: number }[] = [];

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.round((w * h) / 14000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
        z: 0.35 + Math.random() * 0.65,
      }));
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        const near = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > 105) continue;
          ctx.strokeStyle = `rgba(150,130,255,${(1 - d / 105) * (near < 170 ? 0.42 : 0.13)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        ctx.fillStyle = near < 170 ? "rgba(255,190,225,0.9)" : `rgba(190,180,255,${a.z * 0.5})`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.z * 1.6, 0, Math.PI * 2); ctx.fill();
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;
      last = now;
      for (const d of dots) {
        d.x = (d.x + d.vx * d.z * 2 + w) % w;
        d.y = (d.y + d.vy * d.z * 2 + h) % h;
      }
      draw();
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !still.matches) frame = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    };
    const leave = () => { pointer.x = pointer.y = -9999; };

    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    seen.observe(canvas);
    const host = canvas.parentElement!;
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect(); seen.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={ref} className={styles.field} aria-hidden="true" />;
}
