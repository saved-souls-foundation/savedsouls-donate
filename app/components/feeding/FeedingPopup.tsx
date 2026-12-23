"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { holidayPopupDue } from "@/app/components/HolidayPopup";
import s from "./FeedingPopup.module.css";

/**
 * Pop-up op de homepage: één vraag die naar de voedingsgids leidt.
 * Voorbeeld bekijken: zet ?popup=feeding achter de URL van de homepage.
 */
const TEXTS: Record<string, { ask: string; yes: string; no: string; right: string; wrong: string; fact: string; cta: string; close: string }> = {
  en: {
    ask: "Would you give your dog a grape?", yes: "Yes, just one", no: "No, never",
    right: "Good call.", wrong: "Please don't.",
    fact: "Grapes can damage a dog's kidneys, and nobody knows a safe amount. We checked 46 more foods for you.",
    cta: "Open the feeding guide", close: "Close",
  },
  th: {
    ask: "คุณจะให้หมากินองุ่นไหม?", yes: "ให้ แค่ลูกเดียว", no: "ไม่ให้เด็ดขาด",
    right: "ถูกต้อง", wrong: "อย่าให้เลย",
    fact: "องุ่นทำให้ไตของหมาเสียหายได้ และไม่มีใครรู้ว่ากินเท่าไรจึงปลอดภัย เราเช็กอาหารอีก 46 ชนิดไว้ให้คุณแล้ว",
    cta: "เปิดคู่มืออาหารหมาแมว", close: "ปิด",
  },
  nl: {
    ask: "Zou jij je hond een druif geven?", yes: "Ja, eentje kan wel", no: "Nee, nooit",
    right: "Goed zo.", wrong: "Liever niet.",
    fact: "Druiven kunnen de nieren van een hond beschadigen, en niemand weet welke hoeveelheid veilig is. We zochten nog 46 producten voor je uit.",
    cta: "Open de voedingsgids (Engels)", close: "Sluiten",
  },
};

const LS_KEY = "ssf_feeding_popup";
/** Gedeeld met ExitIntentPopup, die na sluiten 7 dagen wacht. */
const LS_EXIT_CLOSED_AT = "ssf_popup_closed_at";
const DAY = 24 * 60 * 60 * 1000;
const REPEAT_AFTER = 30 * DAY;
const SHOW_DELAY = 6_000;
/** Cookiemelding genegeerd? Dan na deze tijd toch tonen. */
const MAX_COOKIE_WAIT = 20_000;

function maySee(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(LS_KEY) ?? 0) > REPEAT_AFTER && !holidayPopupDue();
  } catch {
    return false;
  }
}

function remember() {
  try {
    localStorage.setItem(LS_KEY, String(Date.now()));
    // De donatie-pop-up houdt nog één dag rust, zodat er geen twee na elkaar komen
    const closed = Number(localStorage.getItem(LS_EXIT_CLOSED_AT) ?? 0);
    localStorage.setItem(LS_EXIT_CLOSED_AT, String(Math.max(closed, Date.now() - 6 * DAY)));
  } catch {
    /* ignore */
  }
}

export default function FeedingPopup() {
  const locale = useLocale();
  const pathname = usePathname() ?? "";
  const t = TEXTS[locale];
  const isHome = pathname.split("/").filter(Boolean).length === 1;
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<"right" | "wrong" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!isHome || !TEXTS[locale]) return;
    const preview = new URLSearchParams(window.location.search).get("popup") === "feeding";
    if (!preview && !maySee()) return;
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const attempt = () => {
      let cookieChoice = true;
      try { cookieChoice = localStorage.getItem("cookie-consent") != null; } catch { /* ignore */ }
      const wait = (!cookieChoice && Date.now() - start < MAX_COOKIE_WAIT) || document.querySelector('[aria-modal="true"]') != null;
      if (!preview && wait) { timer = setTimeout(attempt, 1000); return; }
      if (!preview) remember();
      setAnswer(null);
      setOpen(true);
    };
    timer = setTimeout(attempt, preview ? 300 : SHOW_DELAY);
    return () => { clearTimeout(timer); setOpen(false); };
  }, [isHome, locale]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  if (!open || !t) return null;
  const close = () => setOpen(false);

  return (
    <dialog ref={dialog} className={s.dialog} aria-modal="true" aria-labelledby="feeding-popup-title" onClose={close} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={s.card} data-answered={answer ? "" : undefined}>
        <div className={s.photo}><Image src="/feeding/hero-dog.webp" alt="" fill sizes="(max-width: 600px) 100vw, 460px" /></div>
        <button type="button" className={s.close} aria-label={t.close} onClick={close}><X size={22} aria-hidden /></button>
        <div className={s.text}>
          <h2 id="feeding-popup-title">{answer ? t[answer] : t.ask}</h2>
          <div aria-live="polite">{answer && <p>{t.fact}</p>}</div>
          {answer ? (
            <Link href="/feeding-guide" locale={locale === "th" ? "th" : "en"} className={s.primary} onClick={close}>{t.cta}</Link>
          ) : (
            <div className={s.choices}>
              <button type="button" onClick={() => setAnswer("wrong")}>{t.yes}</button>
              <button type="button" onClick={() => setAnswer("right")}>{t.no}</button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
