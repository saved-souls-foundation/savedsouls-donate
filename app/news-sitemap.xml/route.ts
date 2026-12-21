import { NEWS_LANGS } from "@/data/world-news";
import { newsUrl, recentNews } from "@/lib/news";

export const revalidate = 3600;

const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Nieuwslijst voor Google Nieuws: alleen berichten van de laatste twee dagen, zoals Google vraagt. */
export function GET() {
  const urls = recentNews(2).flatMap((item) =>
    NEWS_LANGS.map(
      (lang) => `
  <url>
    <loc>${newsUrl(item.id, lang)}</loc>
    <news:news>
      <news:publication><news:name>Saved Souls Foundation</news:name><news:language>${lang}</news:language></news:publication>
      <news:publication_date>${item.published}</news:publication_date>
      <news:title>${escapeXml(item.title[lang])}</news:title>
    </news:news>
  </url>`,
    ),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls.join("")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
