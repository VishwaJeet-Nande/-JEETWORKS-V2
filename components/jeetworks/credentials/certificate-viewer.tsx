"use client";

/**
 * Full-screen certificate viewer on the native <dialog>, which supplies the focus trap,
 * Escape to close and an inert page behind it.
 */

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Minimize2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ALL, numberOf } from "./data";
import styles from "./certificate-viewer.module.css";

const VIEWABLE = ALL.filter((c) => c.certificate);

export default function CertificateViewer({
  openId, onChange, onClose,
}: {
  openId: string | null;
  onChange: (id: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [direction, setDirection] = useState(1);
  const [actualSize, setActualSize] = useState(false);
  const index = VIEWABLE.findIndex((c) => c.id === openId);
  const item = VIEWABLE[index];

  const step = useCallback(
    (by: number) => {
      if (index < 0) return;
      setDirection(by);
      setActualSize(false);
      onChange(VIEWABLE[(index + by + VIEWABLE.length) % VIEWABLE.length].id);
    },
    [index, onChange],
  );

  useEffect(() => {
    const d = dialog.current!;
    if (openId && !d.open) {
      d.showModal();
      setActualSize(false);
    } else if (!openId && d.open) d.close();
  }, [openId]);

  useEffect(() => {
    if (!openId) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = previous; };
  }, [openId]);

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-labelledby="viewer-title"
      onClose={onClose}
      onKeyDown={(e) => {
        if (actualSize) return; // arrows scroll the enlarged certificate
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      {item && item.certificate && (
        <div className={styles.layout}>
          <header className={styles.top}>
            <p aria-live="polite">{index + 1} of {VIEWABLE.length} certificates</p>
            <div>
              <button type="button" onClick={() => setActualSize((v) => !v)} aria-pressed={actualSize}>
                {actualSize ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
                {actualSize ? "Fit to screen" : "Actual size"}
              </button>
              <button type="button" onClick={() => dialog.current?.close()} autoFocus>
                <X size={16} aria-hidden="true" /> Close
              </button>
            </div>
          </header>

          <div className={styles.stage} data-actual={actualSize} tabIndex={actualSize ? 0 : -1}
            onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.img
                key={item.id}
                src={item.certificate.full}
                width={item.certificate.width}
                height={item.certificate.height}
                alt={`${item.kind}: ${item.title}, ${item.issuer}, awarded to Vishwajeet Nande`}
                custom={direction}
                variants={{
                  enter: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d * 90, rotateY: d * 14 }),
                  show: { opacity: 1, x: 0, rotateY: 0 },
                  exit: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d * -90, rotateY: d * -14 }),
                }}
                initial="enter" animate="show" exit="exit"
                transition={{ duration: reduced ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                draggable={false}
              />
            </AnimatePresence>
          </div>

          <footer className={styles.bottom}>
            <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous certificate">
              <ArrowLeft size={18} />
            </button>
            <div className={styles.caption}>
              <h3 id="viewer-title"><span>{numberOf(item.id)}</span> {item.title}</h3>
              <p>{item.issuer}, {item.date}</p>
              <p className={styles.links}>
                {item.verify && (
                  <a href={item.verify} target="_blank" rel="noreferrer">Verify credential <ArrowUpRight size={13} aria-hidden="true" /></a>
                )}
                <a href={item.certificate.original} target="_blank" rel="noreferrer">
                  Open original file <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </p>
            </div>
            <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next certificate">
              <ArrowRight size={18} />
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
