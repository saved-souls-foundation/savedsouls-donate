"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Pause, Play } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { WORLD_NEWS, newsLang, newsUi } from "@/data/world-news";

/** Lopende nieuwsband. Stopt bij hover, focus, de pauzeknop en 'verminder beweging'. */
export default function NewsBand() {
  const locale = useLocale();
  const lang = newsLang(locale);
  const ui = newsUi(locale);
  const [paused, setPaused] = useState(false);

  const list = (copy: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy || undefined}>
      {WORLD_NEWS.map((item) => (
        <li key={item.id} className="flex shrink-0 items-center">
          <Link
            href={`/news/${item.id}`}
            tabIndex={copy ? -1 : undefined}
            className="flex min-h-11 items-center gap-2 whitespace-nowrap px-4 text-sm font-medium text-[#0a2a9c] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#0a2a9c]"
          >
            {item.title[lang]}
          </Link>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#9dc3e6]" aria-hidden />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={ui.band} className="news-band flex w-full items-stretch border-b border-[#cfe3f5] bg-[#eaf3fb]">
      <style>{`
        @keyframes news-band-move { to { transform: translateX(-50%); } }
        .news-band-track { animation: news-band-move 60s linear infinite; }
        .news-band-view:hover .news-band-track,
        .news-band-view:focus-within .news-band-track,
        .news-band-track[data-paused="true"] { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .news-band-track { animation: none; }
          .news-band-view { overflow-x: auto; }
          .news-band-toggle { display: none; }
        }
      `}</style>
      <Link href="/blog" className="flex shrink-0 items-center border-r border-[#cfe3f5] px-3 text-sm font-bold text-[#0a2a9c] hover:underline md:px-5">
        {ui.band}
      </Link>
      <div className="news-band-view min-w-0 flex-1 overflow-hidden">
        <div className="news-band-track flex w-max" data-paused={paused}>
          {list(false)}
          {list(true)}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? ui.play : ui.pause}
        className="news-band-toggle flex w-11 shrink-0 items-center justify-center text-[#0a2a9c] hover:bg-[#d6e8f7]"
      >
        {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
      </button>
    </section>
  );
}
