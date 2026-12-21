import adoptEurope from "@/data/news/adopt-dog-from-thailand-europe-rules.json";
import bangkokPetLaw from "@/data/news/bangkok-pet-law-2027.json";
import brazilJaguars from "@/data/news/brazil-jaguar-refuge.json";
import brisbaneKoalas from "@/data/news/brisbane-koalas.json";
import euLaw from "@/data/news/eu-dog-cat-law.json";
import fireworks from "@/data/news/fireworks-ban-netherlands-dogs-cats.json";
import indiaElephant from "@/data/news/india-elephant-well.json";
import pattayaDogs from "@/data/news/pattaya-dogs-charge.json";
import koreaDogMeat from "@/data/news/south-korea-dog-meat-ban-2027.json";
import thailandElephant from "@/data/news/thailand-elephant-calf.json";
import usImport from "@/data/news/us-dog-import-rules.json";
import { NEWS_LANGS, WORLD_NEWS, type NewsLang, type NewsLinkId } from "@/data/world-news";
import { SITE_URL } from "@/lib/metadata";

/** Teksten van de nieuwspagina's. Alleen op de server importeren: alle talen samen zijn te groot voor de browser. */
export type NewsArticle = {
  /** Kort antwoord bovenaan; ook de omschrijving in Google en op het blog. */
  summary: string;
  sections: { h?: string; p: string[] }[];
  /** Wat Saved Souls er zelf van merkt. Alleen feiten die ook elders op de site staan. */
  ssf: string;
  faq?: { q: string; a: string }[];
};

const ARTICLES: Record<string, Record<NewsLang, NewsArticle>> = {
  "adopt-dog-from-thailand-europe-rules": adoptEurope,
  "bangkok-pet-law-2027": bangkokPetLaw,
  "brazil-jaguar-refuge": brazilJaguars,
  "brisbane-koalas": brisbaneKoalas,
  "eu-dog-cat-law": euLaw,
  "fireworks-ban-netherlands-dogs-cats": fireworks,
  "india-elephant-well": indiaElephant,
  "pattaya-dogs-charge": pattayaDogs,
  "south-korea-dog-meat-ban-2027": koreaDogMeat,
  "thailand-elephant-calf": thailandElephant,
  "us-dog-import-rules": usImport,
};

export const getNewsItem = (slug: string) => WORLD_NEWS.find((n) => n.id === slug);

export function getNewsArticle(slug: string, lang: NewsLang): NewsArticle {
  const article = ARTICLES[slug]?.[lang];
  if (!article) throw new Error(`Nieuwstekst ontbreekt: data/news/${slug}.json (${lang}), of niet toegevoegd in lib/news.ts`);
  return article;
}

export const newsUrl = (slug: string, lang: NewsLang) => `${SITE_URL}/${lang}/news/${slug}`;

export const newsLanguages = (slug: string): Record<string, string> => ({
  ...Object.fromEntries(NEWS_LANGS.map((lang) => [lang, newsUrl(slug, lang)])),
  "x-default": newsUrl(slug, "en"),
});

/** Berichten die de afgelopen `days` dagen online kwamen (voor Google Nieuws en IndexNow). */
export const recentNews = (days: number, now = Date.now()) =>
  WORLD_NEWS.filter((n) => {
    const age = now - Date.parse(n.published);
    return age >= 0 && age <= days * 86_400_000;
  });

type Labels = Record<NewsLang, string>;

export const NEWS_LINKS: Record<NewsLinkId, { href: string; label: Labels }> = {
  adopt: { href: "/adopt", label: { nl: "Honden en katten die een thuis zoeken", en: "Dogs and cats looking for a home", de: "Hunde und Katzen, die ein Zuhause suchen", fr: "Chiens et chats à adopter", es: "Perros y gatos que buscan un hogar", th: "สุนัขและแมวที่กำลังหาบ้าน" } },
  airbridge: { href: "/luchtbrug", label: { nl: "Zo reist een hond van Thailand naar Europa", en: "How a dog travels from Thailand to Europe", de: "So reist ein Hund von Thailand nach Europa", fr: "Comment un chien voyage de Thaïlande en Europe", es: "Cómo viaja un perro de Tailandia a Europa", th: "การเดินทางของสุนัขจากไทยไปยุโรป" } },
  passport: { href: "/pet-passport", label: { nl: "Dierenpaspoort en reizen", en: "Pet passport and travel", de: "Heimtierausweis und Reisen", fr: "Passeport pour animaux et voyages", es: "Pasaporte de mascotas y viajes", th: "พาสปอร์ตสัตว์เลี้ยงและการเดินทาง" } },
  microchip: { href: "/microchipping", label: { nl: "Je hond of kat laten chippen", en: "Microchipping your dog or cat", de: "Hund oder Katze chippen lassen", fr: "Faire pucer son chien ou son chat", es: "Poner microchip a tu perro o gato", th: "การฝังไมโครชิปสุนัขและแมว" } },
  sterilization: { href: "/sterilization", label: { nl: "Waarom sterilisatie helpt", en: "Why sterilisation helps", de: "Warum Kastration hilft", fr: "Pourquoi la stérilisation aide", es: "Por qué ayuda la esterilización", th: "ทำไมการทำหมันจึงช่วยได้" } },
  streetdogs: { href: "/street-dogs-thailand", label: { nl: "Straathonden in Thailand", en: "Street dogs in Thailand", de: "Straßenhunde in Thailand", fr: "Les chiens des rues en Thaïlande", es: "Perros callejeros en Tailandia", th: "สุนัขจรจัดในประเทศไทย" } },
  survivors: { href: "/dog-meat-survivors", label: { nl: "Wat honden uit de vleeshandel ons leerden", en: "What survivors of the dog meat trade taught us", de: "Was uns Überlebende des Hundefleischhandels lehrten", fr: "Ce que les rescapés du commerce de viande nous ont appris", es: "Lo que nos enseñaron los supervivientes del comercio de carne", th: "สิ่งที่เราเรียนรู้จากสุนัขที่รอดจากการค้าเนื้อ" } },
  fireworks: { href: "/fireworks-pets", label: { nl: "Meer tips over vuurwerk en huisdieren", en: "More tips on fireworks and pets", de: "Mehr Tipps zu Feuerwerk und Haustieren", fr: "Plus de conseils sur les feux d'artifice et les animaux", es: "Más consejos sobre petardos y mascotas", th: "เคล็ดลับเรื่องพลุและสัตว์เลี้ยงเพิ่มเติม" } },
  dangers: { href: "/dangers", label: { nl: "Gevaren voor honden en katten", en: "Dangers for dogs and cats", de: "Gefahren für Hunde und Katzen", fr: "Les dangers pour chiens et chats", es: "Peligros para perros y gatos", th: "อันตรายสำหรับสุนัขและแมว" } },
  land: { href: "/emergency", label: { nl: "Help ons aan een eigen stuk land", en: "Help us buy land of our own", de: "Helfen Sie uns zu eigenem Land", fr: "Aidez-nous à acheter un terrain", es: "Ayúdanos a comprar un terreno", th: "ช่วยเราซื้อที่ดินของเราเอง" } },
};

type ArticleUi = { ssf: string; faq: string; more: string; related: string; sources: string; back: string; adoptTitle: string; adoptText: string; adopt: string; check: string };

export const ARTICLE_UI: Record<NewsLang, ArticleUi> = {
  nl: { ssf: "Wat betekent dit voor ons?", faq: "Veelgestelde vragen", more: "Meer dierennieuws", related: "Lees verder op onze site", sources: "Bronnen", back: "Al het nieuws", adoptTitle: "Een hond of kat uit Thailand een thuis geven?", adoptText: "Bekijk wie er bij ons in Khon Kaen op een gezin wacht. We helpen je bij elke stap.", adopt: "Bekijk onze dieren", check: "Regels kunnen veranderen. Controleer ze altijd bij de officiële instantie voordat je iets regelt." },
  en: { ssf: "What does this mean for us?", faq: "Frequently asked questions", more: "More animal news", related: "Read more on our site", sources: "Sources", back: "All news", adoptTitle: "Give a dog or cat from Thailand a home?", adoptText: "See who is waiting for a family with us in Khon Kaen. We help you with every step.", adopt: "Meet our animals", check: "Rules can change. Always check with the official authority before you arrange anything." },
  de: { ssf: "Was bedeutet das für uns?", faq: "Häufige Fragen", more: "Mehr Tiernews", related: "Mehr auf unserer Website", sources: "Quellen", back: "Alle Nachrichten", adoptTitle: "Einem Hund oder einer Katze aus Thailand ein Zuhause geben?", adoptText: "Sehen Sie, wer bei uns in Khon Kaen auf eine Familie wartet. Wir helfen Ihnen bei jedem Schritt.", adopt: "Unsere Tiere ansehen", check: "Regeln können sich ändern. Fragen Sie vorher immer bei der zuständigen Behörde nach." },
  fr: { ssf: "Qu'est-ce que cela signifie pour nous ?", faq: "Questions fréquentes", more: "Plus d'actualités animales", related: "À lire aussi sur notre site", sources: "Sources", back: "Toutes les infos", adoptTitle: "Offrir une famille à un chien ou un chat de Thaïlande ?", adoptText: "Découvrez ceux qui attendent une famille chez nous à Khon Kaen. Nous vous aidons à chaque étape.", adopt: "Voir nos animaux", check: "Les règles peuvent changer. Vérifiez toujours auprès de l'autorité officielle avant d'organiser quoi que ce soit." },
  es: { ssf: "¿Qué significa para nosotros?", faq: "Preguntas frecuentes", more: "Más noticias de animales", related: "Más en nuestra web", sources: "Fuentes", back: "Todas las noticias", adoptTitle: "¿Darle un hogar a un perro o gato de Tailandia?", adoptText: "Mira quién espera una familia con nosotros en Khon Kaen. Te ayudamos en cada paso.", adopt: "Ver nuestros animales", check: "Las normas pueden cambiar. Consulta siempre a la autoridad oficial antes de organizar nada." },
  th: { ssf: "เรื่องนี้หมายความว่าอย่างไรสำหรับเรา", faq: "คำถามที่พบบ่อย", more: "ข่าวสัตว์เพิ่มเติม", related: "อ่านต่อบนเว็บไซต์ของเรา", sources: "ที่มา", back: "ข่าวทั้งหมด", adoptTitle: "อยากให้บ้านกับสุนัขหรือแมวจากไทยไหม", adoptText: "มาดูว่าใครกำลังรอครอบครัวอยู่กับเราที่ขอนแก่น เราช่วยคุณทุกขั้นตอน", adopt: "ดูสัตว์ของเรา", check: "กฎอาจเปลี่ยนได้ ควรตรวจสอบกับหน่วยงานทางการก่อนดำเนินการเสมอ" },
};
