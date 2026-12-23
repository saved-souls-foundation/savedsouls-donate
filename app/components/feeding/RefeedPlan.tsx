"use client";

import { useState } from "react";
import { fill, type FeedingUi } from "@/data/feeding/ui";
import { restingEnergy } from "./BowlCalculator";
import s from "./Feeding.module.css";

/** Eerste drie dagen voor een uitgehongerde hond: 33%, 66% en 100% van de rustbehoefte (ASPCApro). */
export default function RefeedPlan({ ui }: { ui: FeedingUi }) {
  const [kg, setKg] = useState(12);
  return (
    <section className={s.plan}>
      <h2>{ui.planTitle}</h2>
      <p className={s.sub}>{ui.planIntro}</p>
      <label className={s.field} style={{ marginTop: 22 }}>
        <span>{ui.weight}<output>{kg} kg</output></span>
        <input type="range" min={3} max={40} value={kg} onChange={(e) => setKg(+e.target.value)} />
      </label>
      <div className={s.days} aria-live="polite">
        {[1 / 3, 2 / 3, 1].map((part, i) => {
          const kcal = restingEnergy(kg) * part;
          return (
            <div key={part}>
              <div className={s.bar}><i style={{ height: `${part * 100}%` }} /></div>
              <strong>{Math.round(kcal / 5) * 5} kcal</strong>
              <p><b>{ui.day} {i + 1}.</b> {ui.planShare[i]}</p>
              <p className={s.small}>{fill(ui.planMeal, { n: Math.round(kcal / 6) })}</p>
              <p className={s.small}>{fill(ui.planSpoon, { g: Math.round(kcal / 0.9 / 5) * 5 })}</p>
            </div>
          );
        })}
      </div>
      <p className={`${s.small} ${s.note}`}>{ui.planNote}</p>
    </section>
  );
}
