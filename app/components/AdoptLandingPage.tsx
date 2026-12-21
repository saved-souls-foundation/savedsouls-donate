import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/app/components/SiteHeader";
import Footer from "@/app/components/Footer";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import type { AnimalRecord } from "@/lib/animals-api";
import { getCachedAnimals } from "@/lib/animals-cached";
import { ADOPT_LANDING_LOCALES, ADOPT_LANDING_SLUGS, LANDINGS, LANDING_UI, landingAnimals, landingLocale, type AdoptLandingLocale, type AdoptLandingSlug } from "@/lib/adopt-landing";
import { alternatesForPath, SITE_URL } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string }> };

export async function adoptLandingMetadata(slug: AdoptLandingSlug, { params }: Props): Promise<Metadata> {
  // Andere talen tonen de Engelse tekst en verwijzen naar /en als hoofdversie
  const lang = landingLocale((await params).locale);
  const { metaTitle: title, metaDescription: description } = LANDINGS[slug][lang];
  const alternates = alternatesForPath(`/adopt/${slug}`, lang, ADOPT_LANDING_LOCALES);
  return {
    title,
    description,
    alternates,
    openGraph: { title, description, url: String(alternates?.canonical), siteName: "Saved Souls Foundation", images: [`${SITE_URL}/og-image.jpg`] },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_URL}/og-image.jpg`] },
  };
}

function AnimalGrid({ animals, lang }: { animals: AnimalRecord[]; lang: AdoptLandingLocale }) {
  const ui = LANDING_UI[lang];
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {animals.map((a) => (
        <li key={a.id}>
          <Link href={`/adopt/${a.type}/${a.id}`} prefetch={false} className="group block overflow-hidden rounded-xl bg-white shadow-sm dark:bg-stone-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={a.image || "/savedsoul-logo.webp"}
              alt={`${a.name}, ${ui.others[a.type === "dog" ? "dogs" : "cats"]}, ${ui.years(a.age)}`}
              loading="lazy"
              width={300}
              height={300}
              className="aspect-square w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            />
            <div className="p-3">
              <h3 className="font-bold text-[#1f7a36] dark:text-[#5fd07b]">{a.name}</h3>
              <p className="text-sm text-stone-600 dark:text-stone-400">
                {ui.gender[a.type][a.gender === "male" ? 0 : 1]} · {ui.years(a.age)}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function AdoptLandingPage({ slug, params }: Props & { slug: AdoptLandingSlug }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = landingLocale(locale);
  const c = LANDINGS[slug][lang];
  const ui = LANDING_UI[lang];
  const { main, extra } = landingAnimals(slug, await getCachedAnimals());
  const url = `${SITE_URL}/${lang}/adopt/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: c.title,
        description: c.metaDescription,
        inLanguage: lang,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: main.length,
          itemListElement: main.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.name, url: `${SITE_URL}/en/adopt/${a.type}/${a.id}` })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: c.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
  const heading = "mb-4 text-2xl font-bold text-stone-800 dark:text-stone-100";
  const link = "font-semibold text-[#1f7a36] underline underline-offset-4 hover:no-underline dark:text-[#5fd07b]";

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950" lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-24 md:pt-28">
        <header className="max-w-3xl">
          <h1 className="mb-4 text-3xl font-bold text-stone-800 dark:text-stone-100 md:text-4xl">{c.title}</h1>
          {c.intro.map((p) => (
            <p key={p} className="mb-4 text-lg leading-relaxed text-stone-600 dark:text-stone-300">{p}</p>
          ))}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/adopt-inquiry" className="rounded-xl bg-[#1f7a36] px-5 py-3 font-semibold text-white hover:opacity-90">{ui.inquiry}</Link>
            <Link href="/adoptieproces" className={link}>{ui.process}</Link>
          </div>
          <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {ADOPT_LANDING_SLUGS.filter((s) => s !== slug).map((s) => (
              <Link key={s} href={`/adopt/${s}`} className={link}>{ui.others[s]}</Link>
            ))}
          </nav>
        </header>

        <section className="mt-12">
          <h2 className={heading}>{c.listTitle} ({main.length})</h2>
          {main.length > 0 ? <AnimalGrid animals={main} lang={lang} /> : <p className="text-stone-600 dark:text-stone-300">{c.empty}</p>}
        </section>

        {extra.length > 0 && (
          <section className="mt-12">
            <h2 className={heading}>{c.extraTitle} ({extra.length})</h2>
            <AnimalGrid animals={extra} lang={lang} />
          </section>
        )}

        <div className="mt-14 grid gap-12 md:grid-cols-[2fr_1fr]">
          <section>
            <h2 className={heading}>{ui.faqTitle}</h2>
            {c.faq.map(({ q, a }) => (
              <div key={q} className="mb-6">
                <h3 className="mb-1 text-lg font-semibold text-stone-800 dark:text-stone-100">{q}</h3>
                <p className="leading-relaxed text-stone-600 dark:text-stone-300">{a}</p>
              </div>
            ))}
          </section>
          <aside>
            <h2 className={heading}>{ui.guidesTitle}</h2>
            <ul className="space-y-3">
              {c.guides.map((g) => (
                <li key={g.href}><Link href={g.href} className={link}>{g.label}</Link></li>
              ))}
            </ul>
          </aside>
        </div>

        <section className="mt-14 rounded-2xl bg-white p-6 dark:bg-stone-900 md:p-8">
          <h2 className={heading}>{ui.helpTitle}</h2>
          <p className="mb-4 max-w-2xl leading-relaxed text-stone-600 dark:text-stone-300">{ui.helpText}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Link href="/sponsor" className={link}>{ui.sponsor}</Link>
            <TrackedDonateLink href="/donate" className={link}>{ui.donate}</TrackedDonateLink>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
