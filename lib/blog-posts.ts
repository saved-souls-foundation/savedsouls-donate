/**
 * Blog posts metadata. Content is in messages via blog.posts.{slug}
 */
export type BlogPost = {
  slug: string;
  date: string; // ISO YYYY-MM-DD
  heroImage: string;
  listingImage?: string; // optional: used on blog listing page instead of heroImage
  images?: string[]; // optional inline images
  layout?: "default" | "adopt"; // adopt = hero with frost overlay, link to adopt page
  source?: "static";
};

/** Facebook posts (van sync-facebook-blog.mjs) */
export type FacebookPost = {
  slug: string;
  date: string;
  heroImage: string;
  listingImage?: string;
  permalink: string;
  message: string;
  excerpt: string;
  /** Extra foto's onder het bericht. */
  images?: string[];
  source: "facebook";
};

/** Posts uit Supabase (posts-tabel, kolommen titel, inhoud, gepubliceerd_op) */
export type DbPost = {
  id: string;
  slug: string;
  titel: string | null;
  inhoud: string | null;
  gepubliceerd_op: string | null;
  date: string; // YYYY-MM-DD afgeleid van gepubliceerd_op
  heroImage: string;
  listingImage?: string;
  category?: string | null;
  source: "database";
};

export type BlogPostOrFacebook = BlogPost | FacebookPost | DbPost;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "please-help-us-adopt",
    date: "2026-02-21",
    heroImage: "/woman-dog-wheelchair.webp",
    listingImage: "/woman-dog-wheelchair.webp",
    layout: "adopt",
  },
  {
    slug: "end-of-month-feeding-costs",
    date: "2025-02-19",
    heroImage: "/blog/food-preparation-hero.png",
    images: ["/blog/vet-ultrasound.png", "/blog/puppy-towel.png", "/blog/dog-with-cast.png"],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

/** Haalt een post op (static of Facebook) op basis van slug */
export function getPostBySlug(slug: string): BlogPostOrFacebook | undefined {
  const staticPost = BLOG_POSTS.find((p) => p.slug === slug);
  if (staticPost) return { ...staticPost, source: "static" as const };
  const fbPost = getFacebookPosts().find((p) => p.slug === slug);
  return fbPost ?? undefined;
}

let _facebookPosts: FacebookPost[] | null = null;

function getFacebookPosts(): FacebookPost[] {
  if (_facebookPosts !== null) return _facebookPosts;
  try {
    // Dynamic import for JSON - works at build/runtime
    const data = require("../data/facebook-posts.json") as unknown;
    _facebookPosts = Array.isArray(data) ? (data as FacebookPost[]) : [];
  } catch {
    _facebookPosts = [];
  }
  return _facebookPosts;
}

export function getAllBlogPosts(): BlogPostOrFacebook[] {
  const staticPosts = BLOG_POSTS.map((p) => ({ ...p, source: "static" as const }));
  const fbPosts = getFacebookPosts();
  const merged = [...staticPosts, ...fbPosts];
  return merged.sort((a, b) => b.date.localeCompare(a.date));
}

export function isFacebookPost(post: BlogPostOrFacebook): post is FacebookPost {
  return post.source === "facebook";
}

export function isDbPost(post: BlogPostOrFacebook): post is DbPost {
  return post.source === "database";
}

/** Foto bij verhalen zonder eigen foto, op onderwerp. De eerste regel die past telt. */
const TOPIC_IMAGES: [RegExp, string][] = [
  [/swim|hydro/, "/dog-swimming.webp"],
  [/wheelchair/, "/dog-wheelchair.webp"],
  [/paraly|disabled/, "/dog-wheelchair-small.webp"],
  [/volunteer|gap-year/, "/volunteers-with-dogs.png"],
  [/adopt/, "/woman-hug-dog.webp"],
  [/law|steril/, "/news/vet-dog.webp"],
  [/donat|sponsor|giving|support/, "/shelter-food.webp"],
  [/street|stray/, "/news/street-dog.webp"],
  [/trauma|emotional/, "/founder-hug.webp"],
  [/meat/, "/dog-sand-happy.webp"],
];
const DEFAULT_BLOG_IMAGE = "/shelter-care.webp";

function imageForTopic(slug: string | null): string {
  return TOPIC_IMAGES.find(([topic]) => slug && topic.test(slug))?.[1] ?? DEFAULT_BLOG_IMAGE;
}

/** Eerste bruikbare tijdstempel (lijst-API gebruikt `published_at`, detail-API `gepubliceerd_op`). */
function pickPublishedTimestamp(row: {
  gepubliceerd_op?: string | null;
  published_at?: string | null;
}): string {
  for (const v of [row.gepubliceerd_op, row.published_at]) {
    if (v == null) continue;
    const s = String(v).trim();
    if (!s) continue;
    const t = Date.parse(s);
    if (!Number.isNaN(t)) return new Date(t).toISOString();
  }
  return new Date().toISOString();
}

/** Maakt een DbPost van een API-response (lijst of detail; titel/title, inhoud optioneel). */
export function toDbPost(row: {
  id: string;
  slug: string | null;
  titel?: string | null;
  title?: string | null;
  inhoud?: string | null;
  gepubliceerd_op?: string | null;
  published_at?: string | null;
  hero_image?: string | null;
  category?: string | null;
}): DbPost {
  const titel = row.titel ?? row.title ?? null;
  const iso = pickPublishedTimestamp(row);
  const date = iso.slice(0, 10);
  const hero = row.hero_image?.trim() || imageForTopic(row.slug);
  const gepubliceerdOpStored =
    row.gepubliceerd_op != null && String(row.gepubliceerd_op).trim() !== ""
      ? String(row.gepubliceerd_op).trim()
      : row.published_at != null && String(row.published_at).trim() !== ""
        ? String(row.published_at).trim()
        : null;
  return {
    id: row.id,
    slug: row.slug ?? row.id,
    titel,
    inhoud: row.inhoud ?? null,
    gepubliceerd_op: gepubliceerdOpStored,
    date,
    heroImage: hero,
    listingImage: hero,
    category: row.category ?? null,
    source: "database",
  };
}

/** Platte tekst voor samenvattingen en metadata. */
export function plainExcerpt(text: string, max = 155): string {
  const plain = text
    .replace(/<[^>]+>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[-*_]{3,}\s*$/gm, " ")
    .replace(/[#*_>`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > max * 0.6 ? space : max)}…`;
}

/** Berichten uit de database en van Facebook bestaan in één taal; die taal is de hoofdversie voor zoekmachines. */
export function detectPostLanguage(text: string): "nl" | "en" | "th" | "ru" | "de" {
  const letters = (re: RegExp) => (text.match(re) ?? []).length;
  if (letters(/[\u0E00-\u0E7F]/g) > letters(/[a-z]/gi)) return "th";
  if (/[\u0400-\u04FF]{8,}/.test(text)) return "ru";
  const count = (re: RegExp) => (text.toLowerCase().match(re) ?? []).length;
  const scores = {
    en: count(/\b(the|and|is|are|with|for|you|of|to)\b/g),
    nl: count(/\b(de|het|een|en|van|niet|voor|met|zijn)\b/g),
    de: count(/\b(der|die|und|das|nicht|ein|eine|mit|ist)\b/g),
  };
  return (Object.keys(scores) as (keyof typeof scores)[]).reduce((a, b) => (scores[b] > scores[a] ? b : a));
}
