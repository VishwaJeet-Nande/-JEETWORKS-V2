"use client";

import { useEffect, useRef } from "react";
import styles from "./credential-vault.module.css";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
};

const PALETTES = [
  { r: 105, g: 95, b: 255 },
  { r: 255, g: 65, b: 125 },
  { r: 40, g: 170, b: 255 },
  { r: 180, g: 85, b: 255 },
];

export default function VaultAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let paletteIndex = 0;
    let paletteStart = performance.now();

    const pointer = { x: -1000, y: -1000 };
    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      width = rect.width;
      height = rect.height;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;

      const count = Math.min(75, Math.max(35, Math.floor(width / 15)));

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          radius: Math.random() * 1.5 + 0.6,
        });
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      pointer.x = inside ? event.clientX - rect.left : -1000;
      pointer.y = inside ? event.clientY - rect.top : -1000;
    };

    const onPointerLeave = () => {
      pointer.x = -1000;
      pointer.y = -1000;
    };

    const draw = (now: number) => {
      if (now - paletteStart > 11000) {
        paletteIndex = (paletteIndex + 1) % PALETTES.length;
        paletteStart = now;
      }

      const current = PALETTES[paletteIndex];
      const next = PALETTES[(paletteIndex + 1) % PALETTES.length];
      const blend = Math.min(1, (now - paletteStart) / 11000);

      const color = {
        r: current.r + (next.r - current.r) * blend,
        g: current.g + (next.g - current.g) * blend,
        b: current.b + (next.b - current.b) * blend,
      };

      ctx.clearRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(
        width * 0.5, height * 0.45, 0,
        width * 0.5, height * 0.45, Math.max(width, height) * 0.7
      );

      glow.addColorStop(0, `rgba(${color.r},${color.g},${color.b},0.065)`);
      glow.addColorStop(1, "rgba(0,0,0,0)");

      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distance = Math.hypot(dx, dy);

          if (distance < 150 && distance > 0) {
            p.x += (dx / distance) * 0.25;
            p.y += (dy / distance) * 0.25;
          }

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const distance = Math.hypot(p.x - q.x, p.y - q.y);

          if (distance < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${color.r},${color.g},${color.b},${0.12 * (1 - distance / 115)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color.r},${color.g},${color.b},0.65)`;
        ctx.fill();
      }

      if (!reducedMotion) {
        animationId = requestAnimationFrame(draw);
      }
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("blur", onPointerLeave);

    draw(performance.now());

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={styles.atmosphere}
      aria-hidden="true"
    />
  );
}
