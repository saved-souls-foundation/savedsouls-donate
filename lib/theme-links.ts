import type { NewsLang } from "@/data/world-news";

/** Links naar de themapagina's. Los bestand zonder teksten, zodat menu en footer klein blijven in de browser. */
export type ThemeLink = { href: string; label: Record<NewsLang, string> };

export const THEME_LINKS = {
  medical: { href: "/medical-fund", label: { nl: "Help mee met bloedtesten en medische zorg", en: "Help fund blood tests and medical care", de: "Bluttests und Tierarztkosten unterstützen", fr: "Aider pour les analyses de sang et les soins", es: "Ayuda con los análisis de sangre y la atención médica", th: "ช่วยค่าตรวจเลือดและค่ารักษา" } },
  assistance: { href: "/assistance-dogs", label: { nl: "Alles over hulphonden", en: "All about assistance dogs", de: "Alles über Assistenzhunde", fr: "Tout sur les chiens d'assistance", es: "Todo sobre los perros de asistencia", th: "เรื่องน่ารู้เกี่ยวกับสุนัขช่วยเหลือ" } },
  volunteer: { href: "/volunteer", label: { nl: "Vrijwilliger worden in Thailand", en: "Become a volunteer in Thailand", de: "Freiwillige Hilfe in Thailand", fr: "Devenir bénévole en Thaïlande", es: "Hazte voluntario en Tailandia", th: "เป็นอาสาสมัครกับเรา" } },
  adopt: { href: "/adopt", label: { nl: "Honden en katten die een thuis zoeken", en: "Dogs and cats looking for a home", de: "Hunde und Katzen, die ein Zuhause suchen", fr: "Chiens et chats à adopter", es: "Perros y gatos que buscan un hogar", th: "สุนัขและแมวที่กำลังหาบ้าน" } },
  disabled: { href: "/disabled-dog-guide", label: { nl: "Leven met een gehandicapte hond", en: "Living with a disabled dog", de: "Leben mit einem behinderten Hund", fr: "Vivre avec un chien handicapé", es: "Vivir con un perro con discapacidad", th: "การใช้ชีวิตกับสุนัขพิการ" } },
  sponsor: { href: "/sponsor", label: { nl: "Sponsor een dier", en: "Sponsor an animal", de: "Tierpate werden", fr: "Parrainer un animal", es: "Apadrina a un animal", th: "อุปถัมภ์สัตว์" } },
  clinic: { href: "/clinic-renovation", label: { nl: "De verbouwing van onze kliniek", en: "The renovation of our clinic", de: "Die Renovierung unserer Klinik", fr: "La rénovation de notre clinique", es: "La renovación de nuestra clínica", th: "การปรับปรุงคลินิกของเรา" } },
  finance: { href: "/financial-overview", label: { nl: "Financieel overzicht", en: "Financial overview", de: "Finanzübersicht", fr: "Bilan financier", es: "Resumen financiero", th: "ภาพรวมการเงิน" } },
} satisfies Record<string, ThemeLink>;

export const hasThemeLang = (locale: string) => ["nl", "en", "de", "de-CH", "fr", "es", "th"].includes(locale);

/** Label in de taal van de bezoeker; niets in talen waarvoor de pagina niet vertaald is. */
export function themeLink(id: keyof typeof THEME_LINKS, locale: string): { href: string; label: string } | null {
  const { href, label }: ThemeLink = THEME_LINKS[id];
  const text = label[(locale === "de-CH" ? "de" : locale) as NewsLang];
  return text ? { href, label: text } : null;
}

/** Voedingsgids: alleen in het Engels en Thai, dus alleen daar in menu, footer en gidsen. */
const FEEDING_LINK: Record<string, { label: string; description: string }> = {
  en: { label: "Feeding guide for dogs and cats", description: "See dinner through their eyes, work out the portion and check what they can eat." },
  th: { label: "คู่มืออาหารหมาแมว", description: "มองมื้อเย็นผ่านสายตาเขา คำนวณปริมาณ และเช็กว่าอะไรกินได้" },
};
export function feedingLink(locale: string): { href: string; label: string; description: string } | null {
  const text = FEEDING_LINK[locale];
  return text ? { href: "/feeding-guide", ...text } : null;
}
