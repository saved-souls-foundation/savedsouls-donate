"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { fill, type FeedingUi } from "@/data/feeding/ui";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import BowlCalculator, { portion, START, type Animal, type CalcState } from "./BowlCalculator";
import PhotoPins, { type Pin } from "./PhotoPins";
import Tongue from "./Tongue";
import s from "./Feeding.module.css";

type View = "you" | Animal;
// Eén punt = 10 smaakpapillen
const BUDS: Record<View, number> = { you: 900, dog: 170, cat: 47 };
const FILTER: Record<View, string | undefined> = { you: undefined, dog: "url(#dog-eyes) blur(.8px)", cat: "url(#dog-eyes) saturate(.55) brightness(1.12) blur(1.5px)" };

export default function FeedingExperience({ ui, title, lead, marketAlt }: { ui: FeedingUi; title: string; lead: string; marketAlt: string }) {
  const [animal, setAnimal] = useState<Animal>("dog");
  const [picked, setPicked] = useState(false);
  const [view, setView] = useState<View>("you");
  const [calc, setCalc] = useState(START);
  const scene = useRef<HTMLElement>(null);

  const choose = (a: Animal) => {
    setAnimal(a);
    setPicked(true);
    setView(a);
    scene.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const look = (v: View) => { setView(v); if (v !== "you") { setAnimal(v); setPicked(true); } };

  const pins: Pin[] = [
    { id: "grapes", x: 67, y: 66, v: "no", ...ui.marketPins.grapes },
    { id: "apple", x: 46, y: 34, v: "some", ...ui.marketPins.apple },
    { id: "watermelon", x: 31, y: 11, v: "some", ...ui.marketPins.watermelon },
    { id: "orange", x: 9, y: 17, v: "some", ...ui.marketPins.orange },
  ];
  const kg = Math.round((portion("dog", calc.dog).grams * 350) / 1000);

  return (
    <>
      <section className={s.hero} data-animal={picked ? animal : undefined}>
        <div className={`${s.face} ${s.faceDog}`}><Image src="/feeding/hero-dog.webp" alt="" fill priority sizes="(max-width: 600px) 100vw, 56vw" style={{ objectPosition: "50% 35%" }} /></div>
        <div className={`${s.face} ${s.faceCat}`}><Image src="/feeding/hero-cat.webp" alt="" fill priority sizes="(max-width: 600px) 100vw, 90vw" style={{ objectPosition: "50% 50%" }} /></div>
        <div className={`${s.wrap} ${s.heroIn}`}>
          <h1>{title}</h1>
          <p>{lead}</p>
          <div className={s.row}>
            <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => choose("dog")}>{ui.feedDog}</button>
            <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => choose("cat")}>{ui.feedCat}</button>
          </div>
        </div>
      </section>

      <section className={s.stage} ref={scene}>
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          {/* Rood-groenblind, zoals honden kijken */}
          <filter id="dog-eyes" colorInterpolationFilters="linearRGB"><feColorMatrix type="matrix" values=".625 .375 0 0 0  .7 .3 0 0 0  0 .3 .7 0 0  0 0 0 1 0" /></filter>
        </svg>
        <div className={s.wrap}>
          <h2>{ui.sceneTitle}</h2>
          <p className={s.sub}>{ui.sceneIntro}</p>
          <div className={s.switch} role="group" aria-label={ui.eyes}>
            {(["you", "dog", "cat"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => look(v)}>{ui[v]}</button>)}
          </div>
          <div className={s.sceneGrid}>
            <PhotoPins src="/feeding/market.webp" width={2000} height={1100} alt={marketAlt} pins={pins} labels={ui.verdict} hint={ui.pinsLeft} filter={FILTER[view]} />
            <div className={s.tongue}>
              <Tongue count={BUDS[view]} label={ui.views[view].buds} />
              <dl aria-live="polite"><dd>{ui.views[view].buds}</dd><dd>{ui.views[view].sweet}</dd></dl>
            </div>
          </div>
          <p className={s.viewLine} aria-live="polite">{ui.views[view].line}</p>
          <p className={s.small}>{ui.tongueNote}</p>
        </div>
      </section>

      <section className={s.block} id="portion">
        <div className={s.wrap}>
          <h2>{ui.calcTitle[animal]}</h2>
          <p className={s.sub}>{ui.calcIntro}</p>
          <BowlCalculator key={animal} animal={animal} ui={ui} value={calc[animal]} onChange={(v: CalcState) => setCalc((c) => ({ ...c, [animal]: v }))} />
          <p className={`${s.small} ${s.note}`}>{ui.calcNote}</p>
        </div>
      </section>

      <section className={s.many}>
        <div className={s.wrap}>
          <h2>{ui.bowlsTitle}</h2>
          <svg viewBox="0 0 1200 288" aria-hidden="true">
            <defs><pattern id="bowls" width="30" height="31.2" patternUnits="userSpaceOnUse"><path d="M4 9H26L22 21H8Z" fill="#3b465e" /></pattern></defs>
            {/* 39 x 9 kommen = 351: die van de bezoeker en onze 350 */}
            <rect width="1170" height="280.8" fill="url(#bowls)" transform="scale(1.0256)" />
            <path d="M4 9H26L22 21H8Z" fill="#ff9a1f" transform="scale(1.0256)" />
          </svg>
          <p className={s.big}>{animal === "dog" ? fill(ui.bowlsDog, { kg }) : ui.bowlsCat}</p>
          <p className={s.sub}>{ui.bowlsCost}</p>
          <TrackedDonateLink href="/donate" className={`${s.btn} ${s.primary}`}>{ui.bowlsCta}</TrackedDonateLink>
        </div>
      </section>
    </>
  );
}
