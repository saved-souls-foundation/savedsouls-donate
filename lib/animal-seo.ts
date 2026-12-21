import type { Metadata } from "next";
import type { AnimalRecord } from "@/lib/animals-api";
import { isIndexableProfile } from "@/lib/animals-cached";
import { plainExcerpt } from "@/lib/blog-posts";
import { SITE_URL } from "@/lib/metadata";

/** Profielen zijn Engelstalig, dus /en is voor elke taal de hoofdversie. */
export const animalUrl = (a: AnimalRecord) => `${SITE_URL}/en/adopt/${a.type}/${a.id}`;

const kind = (a: AnimalRecord) => {
  const young = a.age.includes("month");
  const species = a.type === "dog" ? (young ? "puppy" : "dog") : young ? "kitten" : "cat";
  return `${a.gender} ${species}`;
};
const age = (a: AnimalRecord) => (a.age === "Unknown" ? "" : `, ${a.age.replace("~", "about ")}`);

const describe = (a: AnimalRecord) =>
  a.story?.trim()
    ? plainExcerpt(a.story)
    : `${a.name} is a rescued ${kind(a)}${age(a)} at Saved Souls Foundation in Khon Kaen, Thailand, and is looking for a home.`;

export function animalMetadata(a: AnimalRecord): Metadata {
  const title = `Adopt ${a.name}: ${kind(a)}${age(a)} from Thailand | Saved Souls`;
  const description = describe(a);
  const images = a.image ? [a.image] : [];
  return {
    title,
    description,
    alternates: { canonical: animalUrl(a) },
    robots: { index: isIndexableProfile(a), follow: true },
    openGraph: { title, description, url: animalUrl(a), siteName: "Saved Souls Foundation", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function animalJsonLd(a: AnimalRecord): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemPage",
    name: `Adopt ${a.name}`,
    description: describe(a),
    url: animalUrl(a),
    primaryImageOfPage: a.image || undefined,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Saved Souls Foundation", item: `${SITE_URL}/en` },
        { "@type": "ListItem", position: 2, name: "Adopt", item: `${SITE_URL}/en/adopt` },
        { "@type": "ListItem", position: 3, name: a.name, item: animalUrl(a) },
      ],
    },
  }).replace(/</g, "\\u003c");
}
