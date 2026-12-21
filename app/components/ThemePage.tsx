import Image from "next/image";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/app/components/SiteHeader";
import Footer from "@/app/components/Footer";
import ThemeSections from "@/app/components/ThemeSections";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import { donateCard, newsLang } from "@/data/world-news";
import { ARTICLE_UI } from "@/lib/news";
import { SITE_URL } from "@/lib/metadata";
import { THEMES, faqJsonLd, themeLanguages, themeUrl, type Theme, type ThemeSlug } from "@/lib/themes";

type Props = { params: Promise<{ locale: string }> };

export async function themeMetadata(slug: ThemeSlug, { params }: Props): Promise<Metadata> {
  const lang = newsLang((await params).locale);
  const theme: Theme = THEMES[slug];
  const { metaTitle: title, metaDescription: description } = theme.text[lang];
  const image = `${SITE_URL}${theme.images[0].src}`;
  return {
    title,
    description,
    alternates: { canonical: themeUrl(slug, lang), languages: themeLanguages(slug) },
    openGraph: { type: "article", title, description, url: themeUrl(slug, lang), siteName: "Saved Souls Foundation", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ThemePage({ slug, params }: Props & { slug: ThemeSlug }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = newsLang(locale);
  const theme: Theme = THEMES[slug];
  const c = theme.text[lang];
  const labels = ARTICLE_UI[lang];
  const url = themeUrl(slug, lang);
  const hero = theme.images[0];
  const isFund = slug === "medical-fund";
  const card = donateCard(locale, "home");
  const donate = <TrackedDonateLink href="/donate" className="btn-donate inline-flex min-h-12 items-center rounded-lg px-6 py-3 text-lg font-bold">{card.button}</TrackedDonateLink>;

  const organization = { "@type": "NGO", name: "Saved Souls Foundation", url: SITE_URL, logo: `${SITE_URL}/logo1024x1024.png` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": isFund ? "WebPage" : "Article",
        "@id": `${url}#page`,
        url,
        name: c.title,
        headline: c.title,
        description: c.metaDescription,
        inLanguage: lang,
        image: theme.images.map((i) => `${SITE_URL}${i.src}`),
        publisher: organization,
        ...(isFund
          ? { potentialAction: { "@type": "DonateAction", recipient: organization, target: `${SITE_URL}/${lang}/donate` } }
          : { author: organization, mainEntityOfPage: url }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Saved Souls Foundation", item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: c.title, item: url },
        ],
      },
      faqJsonLd(c.faq),
    ],
  };

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950" lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-24 md:pt-28">
        <header>
          <h1 className="text-3xl font-bold leading-tight text-[#0a2a9c] dark:text-sky-200 md:text-5xl">{c.title}</h1>
          <p className="mt-5 text-xl leading-relaxed text-stone-800 dark:text-stone-200">{c.lead}</p>
          {isFund && <div className="mt-6">{donate}</div>}
        </header>
        <Image src={hero.src} alt={c.alts[0]} width={hero.width} height={hero.height} priority className="mt-8 h-auto w-full rounded-xl" sizes="(max-width: 768px) 100vw, 736px" />
        {c.photoNote && <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{c.photoNote}</p>}

        <ThemeSections theme={theme} lang={lang} />

        <aside className="mt-12 rounded-xl border border-[#9dc3e6] p-6">
          <h2 className="text-2xl font-bold text-[#0a2a9c] dark:text-sky-300">{isFund ? c.title : labels.adoptTitle}</h2>
          <p className="mb-5 mt-2 text-lg text-stone-700 dark:text-stone-300">{isFund ? card.text : labels.adoptText}</p>
          <div className="flex flex-wrap gap-4">
            {!isFund && <Link href="/adopt" className="inline-flex min-h-12 items-center rounded-lg bg-[#1f7a36] px-6 py-3 text-lg font-bold text-white hover:opacity-90">{labels.adopt}</Link>}
            {donate}
          </div>
        </aside>
      </main>
      <Footer />
    </div>
  );
}
