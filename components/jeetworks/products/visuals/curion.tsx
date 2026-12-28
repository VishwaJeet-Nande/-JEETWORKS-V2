"use client";

/** Curion AI: mock interview, answer evaluation and a readiness shape. No scores are claimed. */

import type { CSSProperties } from "react";
import { useCycle, type VisualProps } from "./shared";
import s from "./visuals.module.css";

const ROUNDS = [
  {
    track: "System design",
    question: "How would you design a service that answers questions from a large document library?",
    answer: ["I would split documents into passages,", "embed and index them,", "retrieve the closest matches,", "then ground the model's reply in them."],
    notes: ["Clear structure", "Names the retrieval step", "Add how you would evaluate it"],
    shape: [0.86, 0.7, 0.55, 0.78, 0.62],
  },
  {
    track: "Backend",
    question: "An endpoint has become slow under load. Where do you look first?",
    answer: ["I start by measuring where time goes,", "check the slow queries,", "add indexes or caching,", "and load test the change."],
    notes: ["Measures before changing", "Concrete next steps", "Mention how to roll back"],
    shape: [0.72, 0.84, 0.76, 0.6, 0.7],
  },
  {
    track: "Behavioural",
    question: "Tell me about a decision you made with incomplete information.",
    answer: ["We had to choose before the data was in,", "so I listed what could be reversed,", "picked the reversible path,", "and set a date to review it."],
    notes: ["Specific situation", "Shows reasoning", "Close with the outcome"],
    shape: [0.66, 0.6, 0.88, 0.72, 0.84],
  },
];

const AXES = ["Structure", "Depth", "Clarity", "Examples", "Role fit"];
const point = (i: number, r: number) => {
  const a = (i / AXES.length) * Math.PI * 2 - Math.PI / 2;
  return [100 + Math.cos(a) * r * 68, 100 + Math.sin(a) * r * 68] as const;
};
const polygon = (values: number[]) => values.map((v, i) => point(i, v).join(",")).join(" ");

export default function CurionVisual({ active }: VisualProps) {
  const [round, choose] = useCycle(active, ROUNDS.length, 6500);
  const r = ROUNDS[round];

  return (
    <div className={`${s.app} ${s.curion}`} data-active={active}>
      <div className={s.bar}>
        <b>Mock interview</b>
        <div className={s.tabs} role="group" aria-label="Interview track">
          {ROUNDS.map((x, i) => (
            <button type="button" key={x.track} aria-pressed={i === round} onClick={() => choose(i)}>{x.track}</button>
          ))}
        </div>
      </div>

      <div className={s.curionGrid}>
        <div className={`${s.panel} ${s.interview}`} key={round}>
          <p className={s.question}>{r.question}</p>
          <div className={s.voice} aria-hidden="true">
            {Array.from({ length: 36 }, (_, i) => <i key={i} style={{ animationDelay: `${-((i * 7) % 13) / 10}s` }} />)}
          </div>
          <p className={s.answer}>
            {r.answer.map((part, i) => <span key={part} style={{ animationDelay: `${0.4 + i * 0.7}s` }}>{part} </span>)}
          </p>
          <ul className={s.notes}>
            {r.notes.map((n, i) => <li key={n} style={{ animationDelay: `${3 + i * 0.35}s` }}>{n}</li>)}
          </ul>
        </div>

        <div className={`${s.panel} ${s.readiness}`}>
          <span className={s.heading}>Readiness</span>
          <svg viewBox="0 0 200 200" role="img" aria-label="Readiness shape across structure, depth, clarity, examples and role fit">
            {[0.34, 0.67, 1].map((k) => <polygon key={k} className={s.web} points={polygon(AXES.map(() => k))} />)}
            {AXES.map((a, i) => {
              const [x, y] = point(i, 1);
              const [lx, ly] = point(i, 1.27);
              return (
                <g key={a}>
                  <line className={s.web} x1="100" y1="100" x2={x} y2={y} />
                  <text x={lx} y={ly + 3} textAnchor="middle">{a}</text>
                </g>
              );
            })}
            <path className={s.shape} d={`M ${polygon(r.shape)} Z`} style={{ d: `path("M ${polygon(r.shape)} Z")` } as CSSProperties} />
          </svg>
          <svg className={s.neural} viewBox="0 0 200 70" aria-hidden="true">
            {[14, 35, 56].flatMap((a) => [8, 28, 48, 62].map((b) => <line key={`${a}${b}`} x1="30" y1={a} x2="100" y2={b} />))}
            {[8, 28, 48, 62].flatMap((b) => [22, 48].map((c) => <line key={`${b}x${c}`} x1="100" y1={b} x2="170" y2={c} />))}
            {[[30, 14], [30, 35], [30, 56], [100, 8], [100, 28], [100, 48], [100, 62], [170, 22], [170, 48]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="3.4" style={{ animationDelay: `${(x / 70) * 0.35}s` }} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
