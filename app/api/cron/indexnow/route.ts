/**
 * Cron: dagelijks. Meldt nieuwsberichten van de laatste twee dagen aan via IndexNow (Bing, en daarmee ChatGPT en Copilot).
 * Beveiligd met Vercel CRON_SECRET (Authorization: Bearer <CRON_SECRET>).
 */
import { NextRequest, NextResponse } from "next/server";
import { NEWS_LANGS } from "@/data/world-news";
import { newsUrl, recentNews } from "@/lib/news";
import { SITE_URL } from "@/lib/metadata";

// Openbare sleutel: staat ook als bestand in /public
const KEY = "4379cbab2a674cf9a0cb6b0dc68b768c";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const news = recentNews(2);
  if (news.length === 0) return NextResponse.json({ submitted: 0 });

  const urlList = [
    ...news.flatMap((item) => NEWS_LANGS.map((lang) => newsUrl(item.id, lang))),
    ...NEWS_LANGS.map((lang) => `${SITE_URL}/${lang}/blog`),
  ];
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList }),
  });
  if (!res.ok) {
    console.error("[cron/indexnow] mislukt:", res.status, await res.text());
    return NextResponse.json({ error: `IndexNow ${res.status}` }, { status: 502 });
  }
  return NextResponse.json({ submitted: urlList.length });
}
