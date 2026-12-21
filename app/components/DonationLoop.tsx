"use client";

import { useEffect, useState } from "react";
import TrackedGoFundMeAnchor from "@/app/components/TrackedGoFundMeAnchor";

const MILESTONES = [
  { pct: 0,    label: "€0" },
  { pct: 0.25, label: "€30K" },
  { pct: 0.5,  label: "€60K" },
  { pct: 0.75, label: "€90K" },
  { pct: 1,    label: "€120K" },
];

const MSGS: [number, string][] = [
  [0,    "350 dogs will lose their home unless we raise €120,000."],
  [0.05, "They have nowhere else to go. Will you help today?"],
  [0.15, "More needed than ever. Share this with one person right now."],
  [0.25, "€25,000 reached — the first land payment is within reach."],
  [0.4,  "Do it for the 50 disabled dogs who cannot fend for themselves."],
  [0.5,  "Halfway. 175 dogs already have a safer future because of you."],
  [0.65, "Can you feel the momentum? Don't stop now."],
  [0.75, "Three quarters there. One final push needed."],
  [0.9,  "Almost at €120K. You could be the one who gets us there."],
  [0.97, "The finish line is right here. Help us cross it."],
  [1,    "€120,000 reached. Thank you for standing by our 350 dogs."],
];

export default function DonationLoop({
  raisedEur: initialRaisedEur,
  goalEur,
}: {
  raisedEur: number;
  goalEur: number;
}) {
  const [raisedEur, setRaisedEur] = useState(initialRaisedEur);

  // De pagina zelf is statisch en kan een oud bedrag bevatten; haal het actuele op.
  useEffect(() => {
    fetch("/api/campaign-stats")
      .then((r) => r.json())
      .then((d) => {
        const amount = Number(d.raised);
        if (amount > 0) setRaisedEur(amount);
      })
      .catch(() => {});
  }, []);

  const pct = Math.min(raisedEur / goalEur, 1);

  // Balk schuift één keer van 0 naar het echte percentage.
  const [barPct, setBarPct] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setBarPct(pct), 200);
    return () => clearTimeout(timer);
  }, [pct]);

  const msg = MSGS.filter(([from]) => pct >= from).at(-1)?.[1] ?? MSGS[0][1];

  // Onbekend bedrag: toon een streepje, nooit "€0".
  const raisedLabel = raisedEur > 0 ? raisedEur.toLocaleString("en-GB") : "–";
  const raisedPct = raisedEur > 0 ? ((raisedEur / goalEur) * 100).toFixed(1) : "–";

  return (
    <section className="bg-white dark:bg-stone-900 py-12 px-6">
      <div className="relative max-w-lg mx-auto">
        {/* Eyebrow */}
        <p className="text-center text-xs font-medium tracking-widest uppercase mb-5" style={{ color: "#A32D2D" }}>
          Emergency appeal
        </p>

        {/* Big number */}
        <div className="text-center mb-8">
          <p className="text-xs tracking-widest uppercase text-stone-400 mb-1">Actually raised</p>
          <p className="text-5xl font-medium tracking-tight" style={{ color: "#7B1010" }}>
            €{raisedLabel}
          </p>
          <p className="text-sm text-stone-400 mt-1">of €{goalEur.toLocaleString("en-GB")} needed</p>
        </div>

        {/* Track */}
        <div className="relative h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 mb-1 overflow-visible">
          <div
            className="h-full rounded-full relative"
            style={{ width: `${barPct * 100}%`, backgroundColor: "#7B1010", transition: "width 1.5s ease-out" }}
          >
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white"
              style={{ backgroundColor: "#7B1010", transform: "translateX(50%)" }}
            />
          </div>
        </div>

        {/* Milestones */}
        <div className="flex justify-between mb-8">
          {MILESTONES.map((m, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: pct >= m.pct ? "#7B1010" : "#e5e7eb" }}
              />
              <span
                className="text-[10px]"
                style={{ color: pct >= m.pct ? "#7B1010" : "#9ca3af" }}
              >
                {m.label}
              </span>
            </div>
          ))}
        </div>

        {/* Message passend bij de stand */}
        <p className="text-center text-sm text-stone-500 dark:text-stone-400 leading-relaxed mb-8 max-w-sm mx-auto">
          {msg}
        </p>

        {/* CTA */}
        <div className="text-center mb-8">
          <TrackedGoFundMeAnchor
            className="btn-donate inline-flex items-center gap-3 px-8 py-4 rounded-full text-base font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="w-2 h-2 rounded-full bg-current animate-pulse shrink-0" />
            Donate now — save their home
          </TrackedGoFundMeAnchor>
          <p className="text-xs text-stone-400 mt-3">Secure. Takes 30 seconds. Every euro counts.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 divide-x divide-stone-100 dark:divide-stone-800 border border-stone-100 dark:border-stone-800 rounded-xl overflow-hidden mb-6">
          {[
            { n: "350", l: "dogs at risk" },
            { n: "50",  l: "disabled dogs" },
            { n: `${raisedPct}%`, l: "of goal reached" },
          ].map((s, i) => (
            <div key={i} className="py-4 text-center">
              <div className="text-xl font-medium text-stone-800 dark:text-stone-100">{s.n}</div>
              <div className="text-[10px] text-stone-400 mt-0.5 leading-tight">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
