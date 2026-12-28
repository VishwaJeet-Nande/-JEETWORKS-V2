"use client";

/** ACS: attendance feeds automated messages, which pass through an approval step. */

import { useCycle, type VisualProps } from "./shared";
import s from "./visuals.module.css";

const FLOW = ["Attendance marked", "Message drafted", "Approval", "Delivered"];
const PEOPLE = [
  { label: "Institution", x: 50, y: 12 },
  { label: "Teachers", x: 12, y: 58 },
  { label: "Students", x: 50, y: 88 },
  { label: "Parents", x: 88, y: 58 },
];
const ABSENT = [6, 17];

export default function AcsVisual({ active }: VisualProps) {
  const [step, choose] = useCycle(active, FLOW.length, 2400);

  return (
    <div className={`${s.app} ${s.campus}`} data-active={active}>
      <ol className={s.flow}>
        {FLOW.map((label, i) => (
          <li key={label} data-state={i < step ? "done" : i === step ? "now" : "next"}>
            <button type="button" onClick={() => choose(i)} aria-current={i === step ? "step" : undefined}>{label}</button>
          </li>
        ))}
      </ol>

      <div className={s.campusGrid}>
        <div className={s.panel}>
          <span className={s.heading}>Class attendance</span>
          <div className={s.seats} role="img" aria-label="Sample class register with two students marked absent">
            {Array.from({ length: 30 }, (_, i) => (
              <i key={i} data-absent={ABSENT.includes(i)} style={{ animationDelay: `${i * 0.04}s` }} />
            ))}
          </div>
          <div className={s.message} data-on={step >= 1}>
            <span>Automated message to parents</span>
            <b>Your child was marked absent today.</b>
            <em data-ok={step >= 2}>{step >= 3 ? "Delivered" : step === 2 ? "Approved" : "Awaiting approval"}</em>
          </div>
        </div>

        <div className={`${s.panel} ${s.network4}`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {PEOPLE.map((p, i) => <line key={p.label} x1="50" y1="50" x2={p.x} y2={p.y} data-on={i === [1, 0, 0, 3][step]} />)}
          </svg>
          <span className={s.hub}>ACS</span>
          {PEOPLE.map((p, i) => (
            <span key={p.label} className={s.node} style={{ left: `${p.x}%`, top: `${p.y}%` }} data-on={i === [1, 0, 0, 3][step]}>
              {p.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
