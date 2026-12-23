"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { MoveHorizontal } from "lucide-react";
import { Link } from "@/i18n/navigation";
import s from "./FeedingHome.module.css";

/** Blok op de homepage: schuif tussen wat jij ziet en wat je hond ziet. Alleen in talen waarvoor de tekst bestaat. */
const TEXTS: Record<string, { title: string; text: string; cta: string; you: string; dog: string; slider: string }> = {
  en: {
    title: "One fruit on this stall can damage a dog's kidneys",
    text: "Slide to see it through your dog's eyes. Then find out which fruit it is, what your dog and cat can eat, and how much belongs in the bowl.",
    cta: "Open the feeding guide", you: "What you see", dog: "What your dog sees", slider: "Slide between your view and your dog's view",
  },
  th: {
    title: "ผลไม้ชนิดหนึ่งบนแผงนี้ทำให้ไตของหมาเสียหายได้",
    text: "เลื่อนดูแผงนี้ผ่านสายตาของหมา แล้วมาดูกันว่าเป็นผลไม้ชนิดไหน หมาแมวกินอะไรได้ และควรให้มื้อละเท่าไร",
    cta: "เปิดคู่มืออาหารหมาแมว", you: "คุณเห็นแบบนี้", dog: "หมาเห็นแบบนี้", slider: "เลื่อนสลับระหว่างสายตาคุณกับสายตาหมา",
  },
  nl: {
    title: "Eén vrucht op deze kraam kan de nieren van je hond beschadigen",
    text: "Schuif en kijk door de ogen van je hond. Ontdek daarna welke vrucht het is, wat je hond en kat mogen eten en hoeveel er in de bak hoort.",
    cta: "Open de voedingsgids (Engels)", you: "Wat jij ziet", dog: "Wat je hond ziet", slider: "Schuif tussen jouw blik en die van je hond",
  },
};

export default function FeedingHome() {
  const locale = useLocale();
  const [split, setSplit] = useState(50);
  const t = TEXTS[locale];
  if (!t) return null;

  // Zelf de vinger volgen: iOS laat een onzichtbare schuifregelaar alleen aan het knopje verslepen
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointermove" && !e.buttons) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.getBoundingClientRect();
    setSplit(Math.round(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100))));
  };

  return (
    <section className={s.section} aria-labelledby="feeding-home-title">
      <div className={s.stage} style={{ "--split": `${split}%` } as CSSProperties} onPointerDown={follow} onPointerMove={follow}>
        <svg className={s.defs} aria-hidden="true"><filter id="feeding-home-dog" colorInterpolationFilters="linearRGB"><feColorMatrix values=".625 .375 0 0 0  .7 .3 0 0 0  0 .3 .7 0 0  0 0 0 1 0" /></filter></svg>
        <Image src="/feeding/market.webp" alt="" fill draggable={false} sizes="(max-width: 1000px) 100vw, 60vw" />
        <div className={s.dog}><Image src="/feeding/market.webp" alt="" fill draggable={false} sizes="(max-width: 1000px) 100vw, 60vw" /></div>
        <span className={s.label} data-side="you" style={{ opacity: split > 22 ? 1 : 0 }}>{t.you}</span>
        <span className={s.label} data-side="dog" style={{ opacity: split < 78 ? 1 : 0 }}>{t.dog}</span>
        <input type="range" min={0} max={100} value={split} aria-label={t.slider} onChange={(e) => setSplit(Number(e.target.value))} />
        <span className={s.handle} aria-hidden="true"><MoveHorizontal size={26} /></span>
      </div>
      <div className={s.text}>
        <h2 id="feeding-home-title">{t.title}</h2>
        <p>{t.text}</p>
        <Link href="/feeding-guide" locale={locale === "th" ? "th" : "en"} className={s.cta}>{t.cta}</Link>
      </div>
    </section>
  );
}
