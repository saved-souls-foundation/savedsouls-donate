import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ParallaxPage from "../../components/ParallaxPage";
import FeedingBanner from "../../components/feeding/FeedingBanner";
import Footer from "../../components/Footer";
import { GIDSEN_GROUPS } from "@/lib/gidsen-data";
import GidsenHub from "./GidsenHub";
import GidsenAccordion from "./GidsenAccordion";
import AnimalWelfareOrgsSection from "./AnimalWelfareOrgsSection";

export default async function GidsenPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("gidsen");
  const tCommon = await getTranslations("common");

  return (
    <ParallaxPage backgroundImage="/savedsoul-logo-bg.webp" noOverlay speed={0.2}>
      <div className="min-h-screen bg-white dark:bg-stone-900">
        <main className="max-w-5xl mx-auto">
          {/* Hero section */}
          <header
            className="py-12 text-center"
            style={{ backgroundColor: "#f0faf4" }}
          >
            <span className="text-5xl block mb-3" aria-hidden>📖</span>
            <h1 className="text-2xl md:text-3xl font-bold text-stone-900 dark:text-stone-100 mb-2">
              {t("title")}
            </h1>
            <p className="text-base text-stone-600 dark:text-stone-400 max-w-lg mx-auto px-4">
              {t("subtitle")}
            </p>
          </header>

          {/* Search + Category cards */}
          <section className="py-8">
            <div className="px-6"><FeedingBanner locale={locale} /></div>
            <GidsenHub groups={GIDSEN_GROUPS} />
          </section>

          {/* Alle gidsen per categorie (klik op kaart gaat hier naartoe met anker) */}
          <section className="max-w-5xl mx-auto px-6 py-8" aria-labelledby="gidsen-accordion-heading">
            <h2 id="gidsen-accordion-heading" className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-4">
              {t("allGuidesByCategory")}
            </h2>
            <GidsenAccordion groups={GIDSEN_GROUPS} accentGreen="#2aa348" />
          </section>

          {/* Partner organisations */}
          <section className="max-w-5xl mx-auto px-6 pb-12">
            <AnimalWelfareOrgsSection />
          </section>

          {/* Bottom nav */}
          <div className="flex flex-wrap gap-4 justify-center items-center pb-16">
            <Link
              href="/get-involved"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-medium border-2 border-stone-300 dark:border-stone-600 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              ← {t("backToGetInvolved")}
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-medium border-2 border-stone-300 dark:border-stone-600 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              ← {tCommon("backToHome")}
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    </ParallaxPage>
  );
}
