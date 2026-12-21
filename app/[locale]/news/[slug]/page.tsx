import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/app/components/SiteHeader";
import Footer from "@/app/components/Footer";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import { NEWS_LANGS, WORLD_NEWS, donateCard, newsLang, newsUi } from "@/data/world-news";
import { ARTICLE_UI, NEWS_LINKS, getNewsArticle, getNewsItem, newsLanguages, newsUrl } from "@/lib/news";
import { SITE_URL } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string; slug: string }> };

/** Talen met een eigen tekst staan klaar; de andere talen tonen Engels en worden bij het eerste bezoek gemaakt. */
export const generateStaticParams = () => NEWS_LANGS.flatMap((locale) => WORLD_NEWS.map((n) => ({ locale, slug: n.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = getNewsItem(slug);
  if (!item) return { title: "News", robots: { index: false } };
  const lang = newsLang(locale);
  const title = item.title[lang];
  const { summary } = getNewsArticle(slug, lang);
  const image = `${SITE_URL}${item.image}`;
  return {
    title: `${title} | Saved Souls`,
    description: summary,
    alternates: { canonical: newsUrl(slug, lang), languages: newsLanguages(slug) },
    openGraph: { type: "article", title, description: summary, url: newsUrl(slug, lang), siteName: "Saved Souls Foundation", publishedTime: item.published, images: [image] },
    twitter: { card: "summary_large_image", title, description: summary, images: [image] },
  };
}

const formatDate = (date: string, lang: string) =>
  new Intl.DateTimeFormat(lang, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));

export default async function NewsArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const item = getNewsItem(slug);
  if (!item) notFound();

  const lang = newsLang(locale);
  const article = getNewsArticle(slug, lang);
  const ui = newsUi(locale);
  const labels = ARTICLE_UI[lang];
  const title = item.title[lang];
  const url = newsUrl(slug, lang);
  const card = item.cta === "adopt" ? null : donateCard(locale, item.cta);
  const more = WORLD_NEWS.filter((n) => n.id !== slug).slice(0, 3);

  const organization = { "@type": "NGO", name: "Saved Souls Foundation", url: SITE_URL, logo: `${SITE_URL}/logo1024x1024.png` };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        headline: title,
        description: article.summary,
        inLanguage: lang,
        datePublished: item.published,
        dateModified: item.published,
        image: [`${SITE_URL}${item.image}`],
        author: organization,
        publisher: organization,
        isBasedOn: item.sources.map((s) => s.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Saved Souls Foundation", item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: ui.heading, item: `${SITE_URL}/${lang}/blog` },
          { "@type": "ListItem", position: 3, name: title, item: url },
        ],
      },
      ...(article.faq
        ? [{ "@type": "FAQPage", mainEntity: article.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }]
        : []),
    ],
  };

  const heading = "mb-3 mt-10 text-2xl font-bold text-[#0a2a9c] dark:text-sky-300";
  const text = "mb-4 text-lg leading-relaxed text-stone-700 dark:text-stone-300";
  const link = "font-semibold text-[#0069a8] underline underline-offset-4 hover:no-underline dark:text-sky-400";
  const button = "mt-5 inline-flex min-h-11 items-center rounded-lg px-5 py-2 font-bold";

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950" lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-24 md:pt-28">
        <Link href="/blog" className={link}>← {labels.back}</Link>
        <article>
          <header>
            <p className="mt-6 text-stone-600 dark:text-stone-400">
              <span aria-hidden>{item.flag} </span>
              {item.region[lang]}, <time dateTime={item.date}>{formatDate(item.date, lang)}</time>
            </p>
            <h1 className="mt-2 text-3xl font-bold leading-tight text-[#0a2a9c] dark:text-sky-200 md:text-5xl">{title}</h1>
            <p className="mt-5 text-xl leading-relaxed text-stone-800 dark:text-stone-200">{article.summary}</p>
          </header>
          <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-xl bg-sky-100 dark:bg-stone-800">
            <Image src={item.image} alt="" fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 736px" />
          </div>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{ui.photoNote}</p>

          <div className="mt-8">
            {article.sections.map((section, i) => (
              <section key={section.h ?? i}>
                {section.h && <h2 className={heading}>{section.h}</h2>}
                {section.p.map((p) => <p key={p} className={text}>{p}</p>)}
              </section>
            ))}
          </div>

          <section className="mt-10 rounded-xl bg-[#eaf3fb] p-6 dark:bg-stone-900">
            <h2 className="mb-3 text-2xl font-bold text-[#0a2a9c] dark:text-sky-300">{labels.ssf}</h2>
            <p className="text-lg leading-relaxed text-stone-700 dark:text-stone-300">{article.ssf}</p>
          </section>

          {article.faq && (
            <section>
              <h2 className={heading}>{labels.faq}</h2>
              {article.faq.map(({ q, a }) => (
                <div key={q} className="mb-5">
                  <h3 className="mb-1 text-lg font-bold text-stone-900 dark:text-stone-100">{q}</h3>
                  <p className="text-lg leading-relaxed text-stone-700 dark:text-stone-300">{a}</p>
                </div>
              ))}
              <p className="text-stone-600 dark:text-stone-400">{labels.check}</p>
            </section>
          )}

          <section>
            <h2 className={heading}>{labels.sources}</h2>
            <ul className="space-y-2">
              {item.sources.map((s) => (
                <li key={s.url} className="break-words">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>
                    {s.name}<span className="sr-only"> ({ui.newTab})</span>
                  </a>{" "}
                  <span className="text-stone-600 dark:text-stone-400">{new URL(s.url).hostname.replace("www.", "")}</span>
                </li>
              ))}
            </ul>
          </section>
        </article>

        <aside className="mt-12 rounded-xl border border-[#9dc3e6] p-6">
          <h2 className="text-2xl font-bold text-[#0a2a9c] dark:text-sky-300">{card ? card.title : labels.adoptTitle}</h2>
          <p className="mt-2 text-lg text-stone-700 dark:text-stone-300">{card ? card.text : labels.adoptText}</p>
          <div className="flex flex-wrap gap-x-4">
            {!card && <Link href="/adopt" className={`${button} bg-[#1f7a36] text-white hover:opacity-90`}>{labels.adopt}</Link>}
            <TrackedDonateLink href="/donate" className={`${button} btn-donate`}>{donateCard(locale, "home").button}</TrackedDonateLink>
          </div>
        </aside>

        <nav aria-label={labels.related}>
          <h2 className={heading}>{labels.related}</h2>
          <ul className="space-y-3">
            {item.links.map((id) => (
              <li key={id}><Link href={NEWS_LINKS[id].href} className={link}>{NEWS_LINKS[id].label[lang]}</Link></li>
            ))}
          </ul>
          <h2 className={heading}>{labels.more}</h2>
          <ul className="space-y-3">
            {more.map((n) => (
              <li key={n.id}><Link href={`/news/${n.id}`} className={link}>{n.title[lang]}</Link></li>
            ))}
          </ul>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
