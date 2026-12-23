"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, CircleAlert, X } from "lucide-react";
import type { Verdict } from "@/data/feeding/foods";
import s from "./Feeding.module.css";

export type Pin = { id: string; x: number; y: number; v: Verdict; name: string; text: string };
const ICON = { ok: Check, some: CircleAlert, no: X };

export function VerdictTag({ v, label }: { v: Verdict; label: string }) {
  const Icon = ICON[v];
  return <span className={s.tag} data-v={v}><Icon size={17} strokeWidth={2.6} aria-hidden />{label}</span>;
}

/** Foto met aantikbare punten; het antwoord verschijnt eronder. */
export default function PhotoPins({ src, width, height, alt, pins, labels, hint, filter, full }: {
  src: string; width: number; height: number; alt: string; pins: Pin[]; labels: Record<Verdict, string>; hint: string; filter?: string; full?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const pin = pins.find((p) => p.id === active);
  return (
    <div>
      <div className={s.pins}>
        <div className={s.pinInner} data-full={full || undefined}>
          <Image src={src} width={width} height={height} alt={alt} sizes="(max-width: 900px) 138vw, 860px" style={{ filter }} />
          {pins.map((p) => (
            <button key={p.id} type="button" className={s.pin} style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-label={p.name} aria-pressed={active === p.id}
              data-v={seen.includes(p.id) ? p.v : undefined}
              onClick={() => { setActive(p.id); setSeen((l) => (l.includes(p.id) ? l : [...l, p.id])); }} />
          ))}
        </div>
      </div>
      <div className={s.pinSay} aria-live="polite">
        {pin ? <><VerdictTag v={pin.v} label={labels[pin.v]} /><p><strong>{pin.name}</strong>{pin.text}</p></> : <p className={s.small}>{hint}</p>}
      </div>
    </div>
  );
}
