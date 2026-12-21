"use client";

import { useState, useEffect } from "react";
import { useLocale } from "next-intl";
import { messages } from "@/data/ticker-messages";

const DONORBOX_URL = "https://donorbox.org/saved-souls-foundation-donation";

const getDailyOffset = () => {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return dayOfYear % messages.length;
};

export default function ImpactTicker() {
  const locale = useLocale();
  const lang = locale === "nl" ? "nl" : locale === "de" ? "de" : "en";
  const [raised, setRaised] = useState<number>(0);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    fetch("/api/campaign-stats")
      .then((r) => r.json())
      .then((d) => {
        const amount = d.raised ?? 0;
        if (amount > 0) {
          setRaised(amount);
          setIndex(0); // zet index naar 0 = dynamicMessage
        }
      })
      .catch(() => {});
  }, []);

  const dynamicMessage = {
    nl: `❤️ Al €${raised.toLocaleString("nl-NL")} opgehaald — help ons verder!`,
    en: `❤️ €${raised.toLocaleString("en-GB")} raised — help us reach our goal!`,
    de: `❤️ €${raised.toLocaleString("de-DE")} gesammelt — hilf uns weiter!`,
    url: "/emergency",
  };

  const allMessages = raised > 0 ? [dynamicMessage, ...messages] : messages;

  useEffect(() => {
    setMounted(true);
    setIndex(getDailyOffset());
    const dismissed = sessionStorage.getItem("tickerDismissed");
    if (dismissed === "true") setDismissed(true);
  }, []);

  useEffect(() => {
    if (dismissed) return;
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % allMessages.length);
        setVisible(true);
      }, 400);
    }, 5000);
    return () => clearInterval(interval);
  }, [dismissed, raised]);

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("tickerDismissed", "true");
  };

  const url = allMessages[index]?.url;
  const currentHref = url
    ? url.startsWith("http")
      ? url
      : `/${locale}${url}`
    : DONORBOX_URL;

  if (!mounted) return null;

  if (dismissed) {
    return (
      <button
        onClick={() => {
          setDismissed(false);
          setVisible(true);
          sessionStorage.removeItem("tickerDismissed");
        }}
        className="fixed bottom-4 right-4 z-[50] w-10 h-10 rounded-full flex items-center justify-center border border-stone-200 bg-white shadow-md hover:bg-stone-50"
        aria-label="Ticker openen"
      >
        🐾
      </button>
    );
  }

  const donateLabel = lang === "nl" ? "Doneer" : lang === "de" ? "Spenden" : "Donate";
  const closeLabel = lang === "nl" ? "Sluiten" : lang === "de" ? "Schließen" : "Close";

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[50] border-t border-stone-200 bg-white text-[#1c2b4a] md:inset-x-auto md:bottom-6 md:right-4 md:w-[280px] md:rounded-xl md:border md:shadow-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center gap-3 py-1 pl-4 pr-1 md:items-start md:py-2">
        <a
          href={currentHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 flex-1 items-center gap-3 text-xs font-medium leading-relaxed md:block md:py-1"
        >
          <span
            className="min-w-0 flex-1 truncate transition-opacity duration-400 md:block md:whitespace-normal"
            style={{ opacity: visible ? 1 : 0 }}
          >
            {allMessages[index][lang]}
          </span>
          <span className="shrink-0 font-bold text-[#0a2a9c] underline underline-offset-4 md:mt-1 md:inline-block">{donateLabel}</span>
        </a>
        <button
          type="button"
          onClick={handleDismiss}
          className="flex h-11 w-11 shrink-0 items-center justify-center text-lg leading-none text-stone-500 hover:text-stone-900 md:-mt-1"
          aria-label={closeLabel}
        >
          ×
        </button>
      </div>
    </div>
  );
}
