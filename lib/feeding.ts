import type { Metadata } from "next";
import en from "@/data/feeding/en";
import th from "@/data/feeding/th";
import type { FeedingContent, FeedingPage, Topic } from "@/data/feeding/types";
import { SITE_URL } from "@/lib/metadata";

/**
 * Voedingsgids (/feeding-guide). Bestaat in het Engels en Thai.
 * Andere talen tonen de Engelse tekst, met /en als hoofdversie voor zoekmachines.
 */
export const FEEDING_LANGS = ["en", "th"] as const;
export type FeedingLang = (typeof FEEDING_LANGS)[number];
export const FEEDING: Record<FeedingLang, FeedingContent> = { en, th };
export const TOPICS = ["dogs", "cats", "can-dogs-eat", "can-cats-eat", "homemade-food", "hungry-street-dogs"] as const satisfies readonly Topic[];

export const FEEDING_PUBLISHED = "2026-12-23";

/** width/height van het bronbestand; og = 1200x630 voor delen */
export const TOPIC_IMAGES: Record<Topic, { src: string; width: number; height: number; og: string; position?: string }> = {
  dogs: { src: "/feeding/dogs.webp", width: 1800, height: 1201, og: "/feeding/og-dogs.jpg", position: "50% 30%" },
  cats: { src: "/feeding/cats.webp", width: 1800, height: 1440, og: "/feeding/og-cats.jpg", position: "50% 35%" },
  "can-dogs-eat": { src: "/feeding/market.webp", width: 2000, height: 1100, og: "/feeding/og-market.jpg" },
  "can-cats-eat": { src: "/feeding/kittens.webp", width: 1600, height: 1066, og: "/feeding/og-cats.jpg", position: "50% 40%" },
  "homemade-food": { src: "/feeding/vegetables.webp", width: 1800, height: 1013, og: "/feeding/og-vegetables.jpg" },
  "hungry-street-dogs": { src: "/feeding/street.webp", width: 1800, height: 1200, og: "/feeding/og-street.jpg", position: "50% 45%" },
};

const S = {
  msd: { name: "MSD Veterinary Manual: Nutritional Requirements of Small Animals", url: "https://www.msdvetmanual.com/management-and-nutrition/nutrition-small-animals/nutritional-requirements-of-small-animals" },
  aspcaAvoid: { name: "ASPCA: People Foods to Avoid Feeding Your Pets", url: "https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets" },
  aspcaShare: { name: "ASPCA: Foods You Can Safely Share with Your Pet", url: "https://www.aspca.org/news/sharing-caring-foods-you-can-safely-share-your-pet" },
  msdHazards: { name: "MSD Veterinary Manual: Food Hazards", url: "https://www.msdvetmanual.com/special-pet-topics/poisoning/food-hazards" },
  akcFoods: { name: "American Kennel Club: Human Foods Dogs Can and Can't Eat", url: "https://www.akc.org/expert-advice/nutrition/human-foods-dogs-can-and-cant-eat/" },
  akcMango: { name: "American Kennel Club: Can Dogs Eat Mango?", url: "https://www.akc.org/expert-advice/nutrition/can-dogs-eat-mango/" },
  akcPuppy: { name: "American Kennel Club: Puppy Feeding Fundamentals", url: "https://www.akc.org/expert-advice/nutrition/puppy-feeding-fundamentals/" },
  akcColor: { name: "American Kennel Club: Can Dogs See Color?", url: "https://www.akc.org/expert-advice/health/are-dogs-color-blind/" },
  petmdTaste: { name: "PetMD: Do Dogs Have Taste Buds?", url: "https://www.petmd.com/dog/general-health/do-dogs-have-taste-buds" },
  ptTaste: { name: "Psychology Today: How Good Is Your Dog's Sense of Taste?", url: "https://www.psychologytoday.com/us/blog/canine-corner/201104/how-good-is-your-dogs-sense-taste" },
  sweet: { name: "Li et al. (2005), PLoS Genetics: cats and the sweet-receptor gene", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1183522/" },
  cornellFeed: { name: "Cornell Feline Health Center: Feeding Your Cat", url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat" },
  cornellOften: { name: "Cornell Feline Health Center: How Often Should You Feed Your Cat?", url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/how-often-should-you-feed-your-cat" },
  cornellWater: { name: "Cornell Feline Health Center: Hydration", url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/hydration" },
  cornellAnorexia: { name: "Cornell Feline Health Center: Anorexia", url: "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/anorexia" },
  wsavaRaw: { name: "WSAVA Global Nutrition Committee: Statement on Risks of Raw Meat-Based Diets (PDF)", url: "https://wsava.org/wp-content/uploads/2020/05/WSAVA-Global-Nutrition-Committee-Statement-on-Risks-of-Raw-Meat.pdf" },
  wsava: { name: "WSAVA: Global Nutrition Guidelines", url: "https://wsava.org/global-guidelines/global-nutrition-guidelines/" },
  davis: { name: "UC Davis: Homemade Dog Food Recipes Can Be Risky Business", url: "https://www.ucdavis.edu/news/homemade-dog-food-recipes-can-be-risky-business-study-finds" },
  fda: { name: "FDA: Proper Storage of Pet Food & Treats", url: "https://www.fda.gov/animal-veterinary/animal-health-literacy/proper-storage-pet-food-treats" },
  refeed: { name: "ASPCApro: Feeding Protocol for Emaciated Dogs", url: "https://www.aspcapro.org/resource/feeding-protocol-nutrition-best-practices-emaciated-dogs" },
  mspca: { name: "MSPCA-Angell: Refeeding Syndrome", url: "https://www.mspca.org/clinical/refeeding-syndrome/" },
  who: { name: "World Health Organization: Rabies", url: "https://www.who.int/news-room/fact-sheets/detail/rabies" },
};

export const SOURCES: Record<Topic | "hub", { name: string; url: string }[]> = {
  hub: [S.msd, S.aspcaAvoid, S.akcColor, S.petmdTaste, S.ptTaste, S.sweet, S.wsava, S.wsavaRaw],
  dogs: [S.msd, S.akcPuppy, S.akcFoods, S.wsava, S.fda],
  cats: [S.msd, S.cornellFeed, S.cornellOften, S.cornellWater, S.cornellAnorexia, S.sweet],
  "can-dogs-eat": [S.aspcaAvoid, S.aspcaShare, S.msdHazards, S.akcFoods, S.akcMango],
  "can-cats-eat": [S.aspcaAvoid, S.aspcaShare, S.msdHazards, S.cornellFeed, S.msd],
  "homemade-food": [S.davis, S.msd, S.wsavaRaw, S.cornellFeed, S.aspcaAvoid],
  "hungry-street-dogs": [S.refeed, S.mspca, S.who],
};

export const feedingLang = (locale: string): FeedingLang => (locale === "th" ? "th" : "en");
export const feedingPath = (topic?: Topic) => `/feeding-guide${topic ? `/${topic}` : ""}`;
export const feedingUrl = (lang: FeedingLang, topic?: Topic) => `${SITE_URL}/${lang}${feedingPath(topic)}`;
export const feedingPage = (lang: FeedingLang, topic?: Topic): FeedingPage => (topic ? FEEDING[lang].topics[topic] : FEEDING[lang].hub);
export const feedingLanguages = (topic?: Topic): Record<string, string> => ({
  en: feedingUrl("en", topic),
  th: feedingUrl("th", topic),
  "x-default": feedingUrl("en", topic),
});

const ogImage = (topic?: Topic) => `${SITE_URL}${topic ? TOPIC_IMAGES[topic].og : "/feeding/og-hero-dog.jpg"}`;

export function feedingMetadata(locale: string, topic?: Topic): Metadata {
  const lang = feedingLang(locale);
  const { metaTitle: title, metaDescription: description } = feedingPage(lang, topic);
  const url = feedingUrl(lang, topic);
  const images = [{ url: ogImage(topic), width: 1200, height: 630 }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: feedingLanguages(topic) },
    openGraph: { type: "article", title, description, url, siteName: "Saved Souls Foundation", locale: lang === "th" ? "th_TH" : "en_US", images },
    twitter: { card: "summary_large_image", title, description, images: [images[0].url] },
  };
}

export function feedingJsonLd(lang: FeedingLang, topic?: Topic, extraFaq: { q: string; a: string }[] = []) {
  const page = feedingPage(lang, topic);
  const hub = feedingPage(lang);
  const url = feedingUrl(lang, topic);
  const organization = { "@type": "NGO", name: "Saved Souls Foundation", url: SITE_URL, logo: `${SITE_URL}/logo1024x1024.png` };
  const crumbs = [
    { name: "Saved Souls Foundation", item: `${SITE_URL}/${lang}` },
    { name: hub.nav, item: feedingUrl(lang) },
    ...(topic ? [{ name: page.nav, item: url }] : []),
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: page.title,
        description: page.metaDescription,
        abstract: page.answer,
        inLanguage: lang,
        image: ogImage(topic),
        datePublished: FEEDING_PUBLISHED,
        dateModified: FEEDING_PUBLISHED,
        author: organization,
        publisher: organization,
        mainEntityOfPage: url,
        citation: SOURCES[topic ?? "hub"].map((s) => s.url),
        ...(topic ? { isPartOf: { "@id": `${feedingUrl(lang)}#article` } } : { hasPart: TOPICS.map((t) => ({ "@id": `${feedingUrl(lang, t)}#article` })) }),
      },
      { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c })) },
      {
        "@type": "FAQPage",
        mainEntity: [{ q: page.answerTitle, a: page.answer }, ...page.faq, ...extraFaq].map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}
