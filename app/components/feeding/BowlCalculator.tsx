"use client";

import { useState } from "react";
import { fill, type FeedingUi } from "@/data/feeding/ui";
import s from "./Feeding.module.css";

export type Animal = "dog" | "cat";
/** Rustbehoefte in kcal per dag (MSD Veterinary Manual) */
export const restingEnergy = (kg: number) => 70 * kg ** 0.75;
// Factor en aantal maaltijden, in dezelfde volgorde als dogStages/catStages
const STAGES: Record<Animal, [factor: number, meals: number][]> = {
  dog: [[1.6, 2], [1.8, 2], [1.4, 2], [3, 4], [2, 3]],
  cat: [[1.2, 2], [1.4, 2], [1, 2], [2.5, 3]],
};
const DRY = 360;
const WET = 90;

export type CalcState = { kg: number; stage: number; density: number };
export const START: Record<Animal, CalcState> = { dog: { kg: 10, stage: 0, density: DRY }, cat: { kg: 4, stage: 0, density: DRY } };
export function portion(animal: Animal, { kg, stage, density }: CalcState) {
  const [factor, meals] = STAGES[animal][stage];
  const kcal = restingEnergy(kg) * factor;
  return { kcal, meals, grams: (kcal / density) * 100 };
}
const round5 = (n: number) => (n < 20 ? Math.round(n) : Math.round(n / 5) * 5);

export default function BowlCalculator({ animal, ui, value, onChange }: { animal: Animal; ui: FeedingUi; value?: CalcState; onChange?: (v: CalcState) => void }) {
  const [own, setOwn] = useState<CalcState>(START[animal]);
  const state = value ?? own;
  const set = (patch: Partial<CalcState>) => { const next = { ...state, ...patch }; setOwn(next); onChange?.(next); };
  const { kcal, meals, grams } = portion(animal, state);
  const stages = animal === "dog" ? ui.dogStages : ui.catStages;
  const wet = state.density < 200;
  // Vulling: de kom is vol bij 900 g; wortel, zodat kleine porties zichtbaar blijven
  const level = 0.12 + 0.88 * Math.min(1, Math.sqrt(grams / 900));
  const top = 118 - level * 88;

  return (
    <div className={s.calc}>
      <div className={s.controls}>
        <label className={s.field}>
          <span>{ui.weight}<output>{state.kg} kg</output></span>
          <input type="range" min={animal === "dog" ? 1 : 0.5} max={animal === "dog" ? 60 : 9} step={animal === "dog" ? 1 : 0.5} value={state.kg} onChange={(e) => set({ kg: +e.target.value })} />
        </label>
        <fieldset>
          <legend>{ui.stage}</legend>
          <div className={s.chips}>{stages.map((name, i) => <button key={name} type="button" className={s.chip} aria-pressed={state.stage === i} onClick={() => set({ stage: i })}>{name}</button>)}</div>
        </fieldset>
        <fieldset>
          <legend>{ui.food}</legend>
          <div className={s.chips}>
            <button type="button" className={s.chip} aria-pressed={!wet} onClick={() => set({ density: DRY })}>{ui.dry}</button>
            <button type="button" className={s.chip} aria-pressed={wet} onClick={() => set({ density: WET })}>{ui.wet}</button>
          </div>
        </fieldset>
        <label className={s.field}>
          <span>{ui.density}<output>{state.density}</output></span>
          <input type="range" min={wet ? 60 : 300} max={wet ? 130 : 460} step={wet ? 5 : 10} value={state.density} onChange={(e) => set({ density: +e.target.value })} />
        </label>
      </div>
      <div className={s.result}>
        <svg className={s.bowl} viewBox="0 0 300 140" aria-hidden="true">
          <defs><clipPath id={`bowl-${animal}`}><path d="M22 22H278L250 118Q248 126 238 126H62Q52 126 50 118Z" /></clipPath></defs>
          <path d="M22 22H278L250 118Q248 126 238 126H62Q52 126 50 118Z" fill="#1d2536" />
          <g clipPath={`url(#bowl-${animal})`}>
            <g style={{ transform: `translateY(${top}px)`, transition: "transform .45s cubic-bezier(.2,.8,.2,1)" }}>
              <path d="M0 12Q40 -2 80 8T160 6T240 8T300 10V160H0Z" fill={wet ? "#a9573a" : "#ff9a1f"} />
              {!wet && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 53) % 300} cy={14 + ((i * 29) % 110)} r="7" fill={i % 3 ? "#d97706" : "#ffb95e"} />)}
            </g>
          </g>
          <rect x="12" y="14" width="276" height="12" rx="6" fill="#e9edf5" />
        </svg>
        <div aria-live="polite">
          <p className={s.grams} style={{ color: "#fff" }}>{round5(grams)}<small>g {ui.perDay}</small></p>
          <p>{round5(grams / meals)} g {fill(ui.perMeal, { n: meals })}</p>
          <p className={s.kcal}>{Math.round(kcal / 10) * 10} {ui.kcal}</p>
          <p>{fill(ui.treats, { n: Math.round(kcal / 10) })}</p>
        </div>
      </div>
    </div>
  );
}
