"use client";

import { useEffect, useState } from "react";

export type VisualProps = { active: boolean };

/**
 * Steps through 0..length-1 while the product is on stage, and holds still otherwise.
 * Choosing a step by hand pauses the automatic cycle for a while.
 */
export function useCycle(active: boolean, length: number, ms: number) {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(0);

  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(
      () => {
        setHeld(0);
        setStep((s) => (s + 1) % length);
      },
      held ? ms * 3 : ms,
    );
    return () => window.clearTimeout(id);
  }, [active, step, held, length, ms]);

  const choose = (next: number) => {
    setStep(next);
    setHeld((h) => h + 1);
  };
  return [step, choose] as const;
}
