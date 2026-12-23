"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import { getActiveHoliday, HOLIDAY_IDS, type ActiveHoliday, type HolidayId } from "@/lib/holidays";
import styles from "./HolidayPopup.module.css";

/**
 * Feestdagen-pop-up: toont op datum de juiste groet met donatieknop (kalender in lib/holidays.ts).
 * Teksten staan per taal in data/holiday-popup/ en worden alleen geladen als er een feestdag is.
 * Voorbeeld bekijken: zet ?holiday=christmas (of een ander id) achter de URL.
 */

type HolidayTexts = {
  cta: string;
  close: string;
  challenge: string;
  holidays: Record<HolidayId, { title: string; body: string }>;
};

type Theme = {
  from: string;
  to: string;
  accent: string;
  particles: string[];
  motion: "fall" | "rise";
  photo: string;
  position?: string;
};

const THEMES: Record<HolidayId, Theme> = {
  newyear: { from: "#141a3c", to: "#3a2a6b", accent: "#f5cf6b", particles: ["✨", "🎉", "⭐"], motion: "rise", photo: "/dog-sand-happy.webp", position: "50% 30%" },
  epiphany: { from: "#2a1454", to: "#5b2a86", accent: "#f5cf6b", particles: ["⭐", "👑", "✨"], motion: "fall", photo: "/dogs-three.webp", position: "50% 25%" },
  easter: { from: "#1f5a43", to: "#3a7541", accent: "#ffe08a", particles: ["🌷", "🐣", "🌼"], motion: "fall", photo: "/dog-fluffy-white.webp", position: "80% 30%" },
  ascension: { from: "#1b4b7a", to: "#346f9f", accent: "#ffe9a8", particles: ["☁️", "🕊️", "✨"], motion: "rise", photo: "/dog-reaching.webp", position: "60% 35%" },
  pentecost: { from: "#8a2415", to: "#ad471a", accent: "#ffe08a", particles: ["🕊️", "🔥", "✨"], motion: "fall", photo: "/ourwork-1.webp", position: "50% 35%" },
  allsaints: { from: "#2b2a3d", to: "#57496b", accent: "#ffd89a", particles: ["🕯️", "🤍", "✨"], motion: "rise", photo: "/hero-hug.webp", position: "50% 40%" },
  halloween: { from: "#1c1026", to: "#7a3306", accent: "#ff9a3c", particles: ["🎃", "🦇", "👻"], motion: "fall", photo: "/dog-black.webp", position: "60% 30%" },
  sinterklaas: { from: "#6d1017", to: "#b3262c", accent: "#f7cf72", particles: ["🎁", "🥕", "🍬"], motion: "fall", photo: "/two-dogs-platform.webp", position: "40% 30%" },
  christmas: { from: "#0e3b2a", to: "#7b1010", accent: "#f7cf72", particles: ["❄️", "🎄", "✨"], motion: "fall", photo: "/dog-wheelchair-small.webp", position: "40% 35%" },
  makha: { from: "#5a2a0c", to: "#95520e", accent: "#ffe0a0", particles: ["🪷", "🕯️", "✨"], motion: "rise", photo: "/shelter-care.webp", position: "50% 65%" },
  songkran: { from: "#0b5a86", to: "#11738a", accent: "#ffe37a", particles: ["💦", "🌸", "💧"], motion: "fall", photo: "/ourwork-2.webp", position: "50% 60%" },
  visakha: { from: "#5c2608", to: "#95580b", accent: "#ffe6a8", particles: ["🪷", "🌕", "✨"], motion: "rise", photo: "/ourwork-3.webp", position: "50% 55%" },
  asalha: { from: "#4a2468", to: "#8a4f14", accent: "#ffdf9e", particles: ["🪷", "☸️", "✨"], motion: "rise", photo: "/dog-wheelchair.webp", position: "50% 50%" },
  okphansa: { from: "#3a1a4f", to: "#b4531b", accent: "#ffd98a", particles: ["🏮", "✨", "🪷"], motion: "rise", photo: "/dog-tricolor.webp", position: "50% 25%" },
  loykrathong: { from: "#0f2350", to: "#5a3a8a", accent: "#ffcf7a", particles: ["🏮", "🪷", "🌕"], motion: "rise", photo: "/dog-red-leash.webp", position: "50% 30%" },
  islamicnewyear: { from: "#0b3d3a", to: "#1a6b5a", accent: "#f2d48a", particles: ["🌙", "⭐", "✨"], motion: "rise", photo: "/dog-white-brown-resting.webp", position: "50% 40%" },
  mawlid: { from: "#0d4630", to: "#2a7d4f", accent: "#f2d48a", particles: ["🌙", "✨", "🌿"], motion: "rise", photo: "/founder-hug.webp", position: "50% 35%" },
  eidfitr: { from: "#12355a", to: "#1b7a78", accent: "#f7d988", particles: ["🌙", "🏮", "⭐"], motion: "fall", photo: "/shelter-food.webp", position: "50% 50%" },
};

const LS_KEY = "ssf_holiday_popup";
/** Zelfde sleutel als ExitIntentPopup: na deze pop-up blijft die 7 dagen weg. */
const LS_EXIT_CLOSED_AT = "ssf_popup_closed_at";
const LS_COOKIE_CONSENT = "cookie-consent";

const REPEAT_AFTER_MS = 3 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 3_500;
/** Cookiemelding genegeerd? Dan na deze tijd toch tonen. */
const MAX_COOKIE_WAIT_MS = 15_000;

/** Pagina's waar al gedoneerd wordt, waar iemand een taak afrondt, of waar een feestgroet ongepast is. */
const BLOCKED_SEGMENTS = new Set([
  "donate", "emergency", "thank-you", "shop", "go", "r", "unsubscribe",
  "admin", "portal", "dashboard", "test-ai",
  "adopt-inquiry", "volunteer-signup", "pet-loss", "first-aid", "disclaimer", "privacy-policy",
]);

function readSeen(): { key?: string; at?: number; donated?: boolean } {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function remember(key: string, donated: boolean) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ key, at: Date.now(), donated }));
    localStorage.setItem(LS_EXIT_CLOSED_AT, String(Date.now()));
  } catch {
    /* ignore */
  }
}

function hasCookieChoice(): boolean {
  try {
    return localStorage.getItem(LS_COOKIE_CONSENT) != null;
  } catch {
    return true;
  }
}

/** Staat er voor deze bezoeker nu een feestgroet klaar? Dan wachten andere pop-ups. */
export function holidayPopupDue(): boolean {
  const holiday = getActiveHoliday(new Date());
  if (!holiday) return false;
  const seen = readSeen();
  return !(seen.key === holiday.key && (seen.donated || Date.now() - (seen.at ?? 0) < REPEAT_AFTER_MS));
}

function HolidayPopup() {
  const locale = useLocale();
  const pathname = usePathname() ?? "";
  const [shown, setShown] = useState<{ holiday: ActiveHoliday; texts: HolidayTexts; preview: boolean } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(
    (donated: boolean) => {
      if (shown && !shown.preview) remember(shown.holiday.key, donated);
      setShown(null);
    },
    [shown],
  );

  useEffect(() => {
    const previewId = new URLSearchParams(window.location.search).get("holiday");
    const preview = HOLIDAY_IDS.find((id) => id === previewId);
    const holiday = preview ? { id: preview, key: `preview-${preview}` } : getActiveHoliday(new Date());
    if (!holiday) return;

    if (!preview) {
      const segment = pathname.split("/").filter(Boolean)[1];
      if (segment && BLOCKED_SEGMENTS.has(segment)) return;
      const seen = readSeen();
      if (seen.key === holiday.key && (seen.donated || Date.now() - (seen.at ?? 0) < REPEAT_AFTER_MS)) return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const start = Date.now();

    const attempt = async () => {
      const waitForCookie = !hasCookieChoice() && Date.now() - start < MAX_COOKIE_WAIT_MS;
      const otherDialog = document.querySelector('[aria-modal="true"]') != null;
      if (!preview && (waitForCookie || otherDialog)) {
        timer = setTimeout(attempt, 1000);
        return;
      }
      try {
        const texts = (await import(`@/data/holiday-popup/${locale}.json`)).default as HolidayTexts;
        if (!cancelled) setShown({ holiday, texts, preview: Boolean(preview) });
      } catch {
        /* teksten niet geladen: geen pop-up */
      }
    };
    timer = setTimeout(attempt, preview ? 300 : SHOW_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      setShown(null);
    };
  }, [pathname, locale]);

  useEffect(() => {
    if (!shown) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close(false);
      } else if (e.key === "Tab") {
        // Focus binnen de pop-up houden
        const items = dialogRef.current?.querySelectorAll<HTMLElement>("a[href], button");
        if (!items?.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === dialogRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [shown, close]);

  if (!shown) return null;

  const { holiday, texts } = shown;
  const theme = THEMES[holiday.id];
  const { title, body } = texts.holidays[holiday.id];

  return (
    <div className={styles.overlay} onClick={() => close(false)}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="holiday-popup-title"
        aria-describedby="holiday-popup-body"
        className={styles.card}
        style={{ "--from": theme.from, "--to": theme.to, "--accent": theme.accent } as CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.photo}>
          <Image
            src={theme.photo}
            alt=""
            fill
            sizes="(max-width: 480px) 100vw, 440px"
            style={{ objectFit: "cover", objectPosition: theme.position ?? "center" }}
          />
        </div>

        <div className={styles.particles} aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className={theme.motion === "fall" ? styles.fall : styles.rise}
              style={{
                left: `${(i * 37 + 5) % 96}%`,
                fontSize: `${12 + ((i * 5) % 11)}px`,
                animationDuration: `${7 + ((i * 3) % 6)}s`,
                animationDelay: `${-((i * 17) % 11)}s`,
              }}
            >
              {theme.particles[i % theme.particles.length]}
            </span>
          ))}
        </div>

        <button type="button" className={styles.close} aria-label={texts.close} onClick={() => close(false)}>
          <X size={20} aria-hidden />
        </button>

        <div className={styles.content}>
          <p className={styles.brand}>Saved Souls Foundation</p>
          <h2 id="holiday-popup-title" className={styles.title}>{title}</h2>
          <p id="holiday-popup-body" className={styles.body}>{body}</p>
          <p className={styles.challenge}>{texts.challenge}</p>
          <TrackedDonateLink href="/donate" className={styles.cta} onClick={() => close(true)}>
            <span aria-hidden>♥</span> {texts.cta}
          </TrackedDonateLink>
        </div>
      </div>
    </div>
  );
}

/** Alleen in de browser: de datum van de bezoeker bepaalt de feestdag, pagina's blijven statisch. */
export default dynamic(() => Promise.resolve(HolidayPopup), { ssr: false });
