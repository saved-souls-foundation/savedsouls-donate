import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getCachedAnimals, isIndexableProfile } from "@/lib/animals-cached";
import { fetchSponsorAnimalsFromApi } from "@/lib/sponsor-api";
import { detectPostLanguage, getAllBlogPosts, isFacebookPost } from "@/lib/blog-posts";
import { getDbPosts } from "@/lib/blog-db";
import { ADOPT_LANDING_LOCALES, ADOPT_LANDING_SLUGS } from "@/lib/adopt-landing";
import { NEWS_LANGS, WORLD_NEWS } from "@/data/world-news";
import { newsLanguages, newsUrl } from "@/lib/news";
import { THEME_SLUGS, themeLanguages, themeUrl } from "@/lib/themes";
import { FEEDING_LANGS, FEEDING_PUBLISHED, TOPICS, feedingLanguages, feedingUrl } from "@/lib/feeding";
import { POSTER_PARTNERS } from "@/lib/partners";

const BASE_URL = "https://www.savedsouls-foundation.org";

const STATIC_PATHS = [
  "",
  "/donate",
  "/donate/causes",
  "/donate/thai",
  "/support",
  "/gallery",
  "/adopt",
  "/adopt-inquiry",
  "/luchtbrug",
  "/sponsor",
  "/press",
  "/influencers",
  "/about-us",
  "/story",
  "/trust-impact",
  "/contact",
  "/partners",
  // Eigen pagina per poster-partner ("<bedrijf> steunt Saved Souls Foundation")
  ...POSTER_PARTNERS.filter((p) => p.slug).map((p) => `/partners/${p.slug}`),
  "/shelters",
  "/volunteer",
  "/street-dogs-thailand",
  "/get-involved",
  "/gidsen",
  "/search",
  "/links",
  "/kids",
  "/school-project",
  "/school-project/materials",
  "/school-project/materials/lesson-1",
  "/school-project/materials/lesson-2",
  "/school-project/materials/fundraising",
  "/school-project/materials/teacher-guide",
  "/nutrition",
  "/toys-training",
  "/feed-a-year",
  "/clinic-renovation",
  "/car-action",
  "/shop",
  "/affiliate",
  "/find-out-more",
  "/soul-saver",
  "/emergency",
  "/visit-and-adopt",
  "/medische-reisvoorbereiding",
  "/adoptieproces",
  "/faq",
  "/health",
  "/raw-hide",
  "/flea-tick-parasite-guide",
  "/general-health",
  "/first-aid",
  "/first-aid-at-home",
  "/first-pet-home",
  "/fireworks-pets",
  "/dangers",
  "/tropics",
  "/infections",
  "/skin-problems",
  "/skin-coat",
  "/cat-flu",
  "/ear-mites-sneezing",
  "/eye-ear-care",
  "/deworming",
  "/heartworm",
  "/vaccinations",
  "/vet-costs-comparison",
  "/william-heinecke-elephants",
  "/neneroyal-thailand",
  "/minor-hotels",
  "/dog-meat-survivors",
  "/disabled-dog-guide",
  "/paralyzed-dogs-guide",
  "/behavior",
  "/dog-home-alone",
  "/walking-dog",
  "/travel-with-pet",
  "/house-training",
  "/moving-with-pet",
  "/cat-hairball",
  "/puppy-socialization",
  "/dog-barking",
  "/cat-indoor-outdoor",
  "/dog-vomiting-diarrhea",
  "/dog-ate-chocolate",
  "/dog-not-eating",
  "/cat-not-drinking",
  "/dog-vomiting",
  "/puppy-schedule",
  "/cat-scratching-furniture",
  "/dog-and-cat-together",
  "/financial-overview",
  "/pet-proof-house",
  "/pet-and-children",
  "/microchipping",
  "/overheating",
  "/pet-sitter",
  "/pet-insurance",
  "/pet-loss",
  "/senior-pet",
  "/toxic-plants",
  "/foster",
  "/sterilization",
  "/pet-passport",
  "/blog",
];

async function getSponsorAnimalIds(): Promise<{ dogs: string[]; cats: string[] }> {
  try {
    const { dogs, cats } = await fetchSponsorAnimalsFromApi();
    return {
      dogs: dogs.map((d) => d.id),
      cats: cats.map((c) => c.id),
    };
  } catch {
    return { dogs: [], cats: [] };
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [animals, sponsorIds, dbPosts] = await Promise.all([
    getCachedAnimals().catch(() => ({ dogs: [], cats: [] })),
    getSponsorAnimalIds(),
    getDbPosts().catch(() => []),
  ]);
  const blogPosts = getAllBlogPosts();

  const MAIN_PATHS = new Set([
    "",
    "/donate",
    "/adopt",
    "/sponsor",
    "/about-us",
    "/contact",
    "/volunteer",
    "/get-involved",
    "/support",
    "/blog",
    "/story",
    "/trust-impact",
    "/gallery",
    "/neneroyal-thailand",
  ]);

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    const localePrefix = `/${locale}`;

    for (const p of STATIC_PATHS) {
      const path = p || "";
      const fullPath = p || "";
      const priority = fullPath === "" ? 1 : MAIN_PATHS.has(fullPath) ? 0.8 : 0.6;
      const changeFrequency =
        fullPath === "/neneroyal-thailand" ? "monthly" : "weekly";
      entries.push({
        url: `${BASE_URL}${localePrefix}${path}`,
        changeFrequency,
        priority,
      });
    }

    for (const post of blogPosts) {
      if (isFacebookPost(post)) continue;
      entries.push({ url: `${BASE_URL}${localePrefix}/blog/${post.slug}`, lastModified: post.date, priority: 0.6 });
    }
  }

  // Sponsorprofielen hebben dezelfde Engelse tekst in elke taal
  for (const type of ["dog", "cat"] as const) {
    for (const id of sponsorIds[`${type}s`]) {
      entries.push({ url: `${BASE_URL}/en/sponsor/${type}/${id}`, changeFrequency: "weekly", priority: 0.5 });
    }
  }

  // Eén taal, dus één adres: anders bieden we 21 kopieën van hetzelfde artikel aan
  const staticSlugs = new Set(blogPosts.map((post) => post.slug));
  for (const post of blogPosts) {
    if (!isFacebookPost(post)) continue;
    entries.push({ url: `${BASE_URL}/${detectPostLanguage(post.message)}/blog/${post.slug}`, lastModified: post.date, priority: 0.5 });
  }
  for (const post of dbPosts) {
    if (staticSlugs.has(post.slug)) continue;
    const lang = detectPostLanguage(`${post.titel ?? ""}\n${post.inhoud ?? ""}`);
    entries.push({ url: `${BASE_URL}/${lang}/blog/${post.slug}`, lastModified: post.date, priority: 0.6 });
  }

  for (const item of WORLD_NEWS) {
    for (const lang of NEWS_LANGS) {
      entries.push({ url: newsUrl(item.id, lang), lastModified: item.published, priority: 0.7, alternates: { languages: newsLanguages(item.id) } });
    }
  }

  for (const slug of THEME_SLUGS) {
    for (const lang of NEWS_LANGS) {
      entries.push({ url: themeUrl(slug, lang), changeFrequency: "monthly", priority: 0.8, alternates: { languages: themeLanguages(slug) } });
    }
  }

  for (const topic of [undefined, ...TOPICS]) {
    for (const lang of FEEDING_LANGS) {
      entries.push({ url: feedingUrl(lang, topic), lastModified: FEEDING_PUBLISHED, changeFrequency: "monthly", priority: topic ? 0.8 : 0.9, alternates: { languages: feedingLanguages(topic) } });
    }
  }

  for (const locale of ADOPT_LANDING_LOCALES) {
    for (const slug of ADOPT_LANDING_SLUGS) {
      entries.push({ url: `${BASE_URL}/${locale}/adopt/${slug}`, changeFrequency: "daily", priority: 0.9 });
    }
  }

  // Dierprofielen zijn Engelstalig; alleen dieren met een eigen verhaal
  for (const a of [...animals.dogs, ...animals.cats].filter(isIndexableProfile)) {
    entries.push({ url: `${BASE_URL}/en/adopt/${a.type}/${a.id}`, changeFrequency: "weekly", priority: 0.7 });
  }

  return entries;
}
