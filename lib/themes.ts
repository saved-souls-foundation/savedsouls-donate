import type { NewsLang } from "@/data/world-news";
import { NEWS_LANGS } from "@/data/world-news";
import { SITE_URL } from "@/lib/metadata";
import { THEME_LINKS as LINKS, type ThemeLink } from "@/lib/theme-links";
import assistanceDogs from "@/data/themes/assistance-dogs.json";
import medicalFund from "@/data/themes/medical-fund.json";
import volunteer from "@/data/themes/volunteer.json";

/** Themapagina's met eigen tekst in zes talen. Andere talen tonen Engels, met /en als hoofdversie. */
export type ThemeText = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  alts: string[];
  photoNote: string;
  sections: { h: string; p: string[]; list?: string[][] }[];
  faq: { q: string; a: string }[];
};
export type Theme = {
  text: Record<NewsLang, ThemeText>;
  /** De eerste foto staat bovenaan; `after` = na welk hoofdstuk de foto komt */
  images: { src: string; width: number; height: number; after?: number }[];
  sources: { name: string; url: string }[];
  links: ThemeLink[];
};

const photo = (name: string, width: number, height: number, after?: number) => ({ src: `/themes/${name}.webp`, width, height, after });

export const THEMES = {
  "assistance-dogs": {
    text: assistanceDogs,
    images: [photo("assistance-dogs-hero", 1200, 750), photo("assistance-training", 1200, 750, 3), photo("assistance-wheelchair", 1200, 750, 7)],
    sources: [
      { name: "Assistance Dogs International", url: "https://assistancedogsinternational.org/resources/adi-terms-definitions/" },
      { name: "Rijksoverheid", url: "https://www.rijksoverheid.nl/vraag-en-antwoord/leven-met-een-beperking/mag-ik-mijn-hulphond-overal-mee-naartoe-nemen" },
      { name: "Behindertengleichstellungsgesetz § 12e", url: "https://www.gesetze-im-internet.de/bgg/__12e.html" },
      { name: "Assistenzhundeverordnung", url: "https://www.gesetze-im-internet.de/ahundv/BJNR243600022.html" },
      { name: "Justice.fr", url: "https://www.justice.fr/fiche/chiens-aveugle-admis-magasins" },
      { name: "ADA: Service Animals", url: "https://www.ada.gov/topics/service-animals/" },
      { name: "Hulphond Nederland", url: "https://hulphond.nl/veelgestelde-vragen/" },
      { name: "Weiss & Greenberg (1997)", url: "https://soar.wichita.edu/items/8531bf0e-9552-414e-9b45-4b6d325c46f8" },
      { name: "NHRC Thailand", url: "https://lms.nhrc.or.th/Document/ebook/E08786/files/basic-html/page47.html" },
    ],
    links: [LINKS.adopt, LINKS.volunteer, LINKS.disabled, LINKS.medical],
  },
  "medical-fund": {
    text: medicalFund,
    images: [photo("medical-hero", 1024, 640), photo("medical-ultrasound", 778, 486, 1), photo("medical-cast", 1008, 630, 5)],
    sources: [
      { name: "Ehrlichia canis in dogs in Khon Kaen (Veterinary World, 2022)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8924376/" },
      { name: "MSD Vet Manual: ehrlichiosis", url: "https://www.msdvetmanual.com/dog-owners/disorders-affecting-multiple-body-systems-of-dogs/ehrlichiosis-and-related-infections-in-dogs" },
      { name: "MSD Vet Manual: heartworm", url: "https://www.msdvetmanual.com/dog-owners/heart-and-blood-vessel-disorders-of-dogs/heartworm-disease-in-dogs" },
      { name: "European Commission", url: "https://food.ec.europa.eu/animals/movement-pets/eu-legislation/non-commercial-movement-non-eu-countries_en" },
    ],
    links: [LINKS.sponsor, LINKS.clinic, LINKS.finance, LINKS.volunteer],
  },
} satisfies Record<string, Theme>;

export type ThemeSlug = keyof typeof THEMES;
export const THEME_SLUGS = Object.keys(THEMES) as ThemeSlug[];

/** Uitbreiding onderaan de bestaande vrijwilligerspagina (geen eigen adres, anders concurreren ze in Google). */
export const VOLUNTEER_GUIDE: Theme = {
  text: volunteer,
  images: [photo("volunteer-comfort", 674, 421), photo("volunteer-pool", 768, 480, 1), photo("volunteer-team", 1200, 750, 3)],
  sources: [{ name: "Royal Thai Embassy: Non-Immigrant O (Volunteer)", url: "https://washingtondc.thaiembassy.org/en/page/non-immigrant-visa-o-volunteer" }],
  links: [LINKS.medical, LINKS.assistance, LINKS.sponsor],
};

export const themeUrl = (slug: string, lang: string) => `${SITE_URL}/${lang}/${slug}`;

export const themeLanguages = (slug: string): Record<string, string> => ({
  ...Object.fromEntries(NEWS_LANGS.map((lang) => [lang, themeUrl(slug, lang)])),
  "x-default": themeUrl(slug, "en"),
});

export const faqJsonLd = (faq: ThemeText["faq"]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
