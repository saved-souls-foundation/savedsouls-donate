import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { detectPostLanguage, getPostBySlug, isDbPost, isFacebookPost, plainExcerpt } from "@/lib/blog-posts";
import { getDbPost } from "@/lib/blog-db";
import { alternatesForPath, SITE_URL } from "@/lib/metadata";
import BlogPostClient from "./BlogPostClient";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 604800;

const absolute = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src}`);

async function loadPost(rawSlug: string, locale: string) {
  const slug = decodeURIComponent(rawSlug);
  const post = getPostBySlug(slug) ?? (await getDbPost(slug));
  if (!post) return null;

  if (isFacebookPost(post) || isDbPost(post)) {
    const text = isFacebookPost(post) ? post.message : `${post.titel ?? ""}\n${post.inhoud ?? ""}`;
    const title = isFacebookPost(post) ? post.message.split("\n")[0].trim() : post.titel || "Blog";
    const description = plainExcerpt(isFacebookPost(post) ? post.excerpt : post.inhoud || title);
    const lang = detectPostLanguage(text);
    // Eén taal, dus één hoofdversie: anders ziet Google 21 kopieën van hetzelfde artikel
    return { post, title, description, lang, alternates: { canonical: `${SITE_URL}/${lang}/blog/${post.slug}` } };
  }

  const t = await getTranslations({ locale, namespace: "blog" });
  return {
    post,
    title: t(`posts.${slug}.title`),
    description: t(`posts.${slug}.excerpt`),
    lang: locale,
    alternates: alternatesForPath(`/blog/${slug}`, locale),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = await loadPost(slug, locale);
  if (!data) return { title: "Blog", robots: { index: false } };
  const { post, title, description, alternates } = data;
  return {
    title: `${title} | Saved Souls`,
    description,
    alternates,
    openGraph: {
      type: "article",
      title,
      description,
      url: String(alternates?.canonical ?? ""),
      siteName: "Saved Souls Foundation",
      publishedTime: post.date,
      images: [absolute(post.heroImage)],
    },
    twitter: { card: "summary_large_image", title, description, images: [absolute(post.heroImage)] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const data = await loadPost(slug, locale);
  if (!data) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: data.title,
    description: data.description,
    inLanguage: data.lang,
    datePublished: data.post.date,
    image: absolute(data.post.heroImage),
    mainEntityOfPage: data.alternates?.canonical,
    author: { "@type": "NGO", name: "Saved Souls Foundation", url: SITE_URL },
    publisher: { "@type": "NGO", name: "Saved Souls Foundation", url: SITE_URL, logo: `${SITE_URL}/logo1024x1024.png` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <BlogPostClient post={data.post} />
    </>
  );
}
