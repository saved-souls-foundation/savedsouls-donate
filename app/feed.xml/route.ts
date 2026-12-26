import { NextResponse } from "next/server";
import { getAllBlogPosts, detectPostLanguage, isFacebookPost, plainExcerpt } from "@/lib/blog-posts";
import { getDbPosts } from "@/lib/blog-db";
import { WORLD_NEWS } from "@/data/world-news";
import { getNewsArticle, newsUrl } from "@/lib/news";

export const revalidate = 604800;

const BASE_URL = "https://www.savedsouls-foundation.org";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const now = new Date().toUTCString();
  const facebook = getAllBlogPosts().filter(isFacebookPost).map((p) => ({
    link: `${BASE_URL}/${detectPostLanguage(p.message)}/blog/${p.slug}`, date: p.date, title: p.message.split("\n")[0], text: p.message,
  }));
  const articles = (await getDbPosts().catch(() => [])).map((p) => {
    const text = `${p.titel ?? ""}\n${p.inhoud ?? ""}`;
    return { link: `${BASE_URL}/${detectPostLanguage(text)}/blog/${p.slug}`, date: p.date, title: p.titel ?? "Blog", text };
  });
  const news = WORLD_NEWS.map((n) => ({
    link: newsUrl(n.id, "en"), date: n.published, title: n.title.en, text: getNewsArticle(n.id, "en").summary,
  }));

  const items = [...news, ...facebook, ...articles]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30)
    .map(({ link, ...p }) => {
      return `
    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${link}</link>
      <description>${escapeXml(plainExcerpt(p.text, 280))}</description>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <guid isPermaLink="true">${link}</guid>
    </item>`;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Saved Souls Foundation</title>
    <link>${BASE_URL}</link>
    <description>News and stories from Saved Souls Foundation, animal sanctuary in Khon Kaen, Thailand.</description>
    <language>en</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;

  return new NextResponse(rss.trim(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
