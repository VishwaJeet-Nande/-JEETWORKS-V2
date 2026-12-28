"use client";

/** LifeLink: an incident on an illustrative (not real) map, matched with an ambulance and hospital. */

import { useCycle, type VisualProps } from "./shared";
import s from "./visuals.module.css";

const INCIDENT = { x: 236, y: 150 };
const HOSPITAL = { x: 338, y: 62 };
const UNITS = [
  { name: "Unit A", x: 72, y: 222, route: "M72 222 H140 V150 H236" },
  { name: "Unit B", x: 140, y: 40, route: "M140 40 V96 H236 V150" },
  { name: "Unit C", x: 344, y: 236, route: "M344 236 H288 V150 H236" },
];
const STATUS = ["Request received", "Ambulance assigned", "En route to patient", "Heading to hospital"];

export default function LifeLinkVisual({ active }: VisualProps) {
  const [step] = useCycle(active, STATUS.length, 2600);
  const [unit, chooseUnit] = useCycle(false, UNITS.length, 1000); // changes only when a visitor picks one

  return (
    <div className={`${s.app} ${s.rescue}`} data-active={active}>
      <div className={s.map}>
        <svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path className={s.river} d="M-10 190 C70 150 120 260 210 210 S330 110 420 130" />
          {[40, 96, 150, 222].map((y) => <line key={y} className={s.road} x1="0" x2="400" y1={y} y2={y} />)}
          {[72, 140, 236, 288, 338].map((x) => <line key={x} className={s.road} y1="0" y2="270" x1={x} x2={x} />)}
          <line className={s.road} x1="0" y1="10" x2="400" y2="260" />
          {[0, 1, 2].map((i) => <circle key={i} className={s.ping} cx={INCIDENT.x} cy={INCIDENT.y} r="8" style={{ animationDelay: `${i * 0.7}s` }} />)}
          {step >= 1 && <path key={unit} className={s.route} d={UNITS[unit].route} pathLength={1} />}
          {step >= 3 && <path className={s.route2} d={`M${INCIDENT.x} ${INCIDENT.y} V96 H${HOSPITAL.x} V${HOSPITAL.y}`} pathLength={1} />}
          <circle className={s.incident} cx={INCIDENT.x} cy={INCIDENT.y} r="8" />
          <g transform={`translate(${HOSPITAL.x} ${HOSPITAL.y})`}>
            <rect className={s.hospital} x="-11" y="-11" width="22" height="22" />
            <path d="M-6 0H6M0 -6V6" stroke="#2a0a1c" strokeWidth="3" />
          </g>
          {UNITS.map((u, i) => <circle key={u.name} className={s.unit} data-on={i === unit} cx={u.x} cy={u.y} r="6.5" />)}
          {step === 2 && (
            <circle key={`m${unit}`} r="6.5" className={s.mover}>
              <animateMotion dur="2.5s" fill="freeze" path={UNITS[unit].route} />
            </circle>
          )}
        </svg>
      </div>

      <div className={`${s.panel} ${s.console}`}>
        <span className={s.heading}>Coordination</span>
        <ol>
          {STATUS.map((x, i) => <li key={x} data-state={i < step ? "done" : i === step ? "now" : "next"}>{x}</li>)}
        </ol>
        <div className={s.units} role="group" aria-label="Choose an ambulance">
          {UNITS.map((u, i) => (
            <button type="button" key={u.name} aria-pressed={i === unit} onClick={() => chooseUnit(i)}>{u.name}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
