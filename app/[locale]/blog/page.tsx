import { setRequestLocale } from "next-intl/server";
import { getDbPosts } from "@/lib/blog-db";
import { plainExcerpt } from "@/lib/blog-posts";
import { getNewsArticle } from "@/lib/news";
import { WORLD_NEWS, newsLang } from "@/data/world-news";
import BlogClient from "./BlogClient";

export const revalidate = 604800;

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const posts = await getDbPosts().catch((e) => {
    console.error("[blog] posts laden mislukt:", e);
    return [];
  });
  // Alleen de samenvatting meesturen: de volledige tekst staat op de detailpagina
  return (
    <BlogClient
      initialPosts={posts.map((p) => ({ ...p, inhoud: plainExcerpt(p.inhoud ?? "") }))}
      newsSummaries={Object.fromEntries(WORLD_NEWS.map((n) => [n.id, getNewsArticle(n.id, newsLang(locale)).summary]))}
    />
  );
}
