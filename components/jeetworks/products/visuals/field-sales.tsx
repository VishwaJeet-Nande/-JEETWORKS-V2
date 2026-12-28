"use client";

/** Field Sales AI: voice capture on the phone, transcription, extracted insights, offline sync. */

import { useState } from "react";
import { useCycle, type VisualProps } from "./shared";
import s from "./visuals.module.css";

const TRANSCRIPT = [
  "Met the store manager this morning.",
  "They want a demo for the wider team.",
  "Main concern is using it with poor network.",
  "Follow up with pricing details next week.",
];
const INSIGHTS = [
  { kind: "Interest", text: "Demo requested for the team" },
  { kind: "Objection", text: "Connectivity in the field" },
  { kind: "Next step", text: "Send pricing next week" },
];

export default function FieldSalesVisual({ active }: VisualProps) {
  const [step] = useCycle(active, 8, 1300);
  const [offline, setOffline] = useState(false);
  const lines = Math.min(step, TRANSCRIPT.length);

  return (
    <div className={`${s.app} ${s.sales}`} data-active={active}>
      <div className={s.phone}>
        <span className={s.notch} aria-hidden="true" />
        <span className={s.heading}>Visit note</span>
        <div className={s.record} data-live={step < 5} aria-hidden="true"><i /><i /><b /></div>
        <div className={s.wave} aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <i key={i} style={{ height: `${22 + ((i * 29) % 70)}%`, animationDelay: `${-((i * 5) % 11) / 10}s` }} />
          ))}
        </div>
        <button type="button" className={s.network} aria-pressed={offline} onClick={() => setOffline(!offline)}>
          <i /> {offline ? "Offline: saved on device" : "Online: synced"}
        </button>
      </div>

      <div className={s.salesMain}>
        <div className={s.panel}>
          <span className={s.heading}>Transcript</span>
          <div className={s.transcript}>
            {TRANSCRIPT.map((t, i) => <p key={t} data-on={i < lines}>{t}</p>)}
          </div>
        </div>
        <div className={s.insights}>
          {INSIGHTS.map((x, i) => (
            <div className={s.panel} key={x.kind} data-on={step >= 4 + i}>
              <span>{x.kind}</span>
              <b>{x.text}</b>
            </div>
          ))}
        </div>
        <div className={`${s.panel} ${s.pipeline}`}>
          {["Captured", "Transcribed", "Analysed", offline ? "Queued" : "Synced"].map((label, i) => (
            <span key={label} data-on={step >= i * 2}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
