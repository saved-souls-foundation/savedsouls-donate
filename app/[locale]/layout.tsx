import type { Metadata } from "next";
import { Suspense } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import RootDocument from "@/app/RootDocument";
import { Noto_Sans_JP, Noto_Sans_KR, Noto_Sans_SC, Noto_Sans_TC } from "next/font/google";
import { routing } from "@/i18n/routing";
import ImpactTicker from "@/app/components/ImpactTicker";
import ThemeRoot from "@/app/components/ThemeRoot";
import ExitIntentPopup from "@/app/components/ExitIntentPopup";
import HolidayPopup from "@/app/components/HolidayPopup";
import FeedingPopup from "@/app/components/feeding/FeedingPopup";
import CookieConsent from "@/app/components/CookieConsent";
import AuthErrorRedirect from "./AuthErrorRedirect";
import HtmlLangSync from "@/app/components/HtmlLangSync";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-kr",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-jp",
  display: "swap",
});

const notoSansTc = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-tc",
  display: "swap",
});

const notoSansSc = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sc",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const rawURL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.savedsouls-foundation.org";
const BASE_URL = rawURL.replace("https://savedsouls-foundation.org", "https://www.savedsouls-foundation.org");

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  const title = t("title");
  const description = t("description");
  const localeUrl = `${BASE_URL}/${locale}`;
  return {
    title,
    description,
    // canonical + hreflang: als HTTP Link-header via next.config.ts (pad-afhankelijk, zonder headers())
    openGraph: {
      title,
      description,
      url: localeUrl,
      siteName: "SavedSouls Foundation",
      locale,
      type: "website",
      images: [
        {
          url: `${BASE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${BASE_URL}/og-image.jpg`],
    },
  };
}

/**
 * Teksten die alleen servercomponenten gebruiken. Die hoeven niet mee naar de browser en zouden elke pagina groter maken.
 * Gaat een clientcomponent er een gebruiken, haal de naam dan uit deze lijst.
 */
const SERVER_ONLY_NAMESPACES = new Set([
  "adoptionProcess",
  "bedankt",
  "bedanktDierenDoktersHaarlem",
  "bedanktDonatieboxMedespelers",
  "bedanktThalangAnimalHospital",
  "disclaimer",
  "freeHomeVisit",
  "fullMedicalCheck",
  "influencers",
  "kids",
  "lifelongSupport",
  "links",
  "neneroyal",
  "press",
  "privacyPolicy",
  "schoolProject",
  "seo",
  "volunteer",
]);

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  let messages: Record<string, unknown> | undefined;
  try {
    messages = await getMessages();
  } catch (e) {
    console.error("[locale layout] getMessages failed:", e);
  }
  if (messages == null || typeof messages !== "object") {
    messages = {};
  }
  const clientMessages = Object.fromEntries(
    Object.entries(messages).filter(([namespace]) => !SERVER_ONLY_NAMESPACES.has(namespace))
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "SavedSouls Foundation",
    url: "https://www.savedsouls-foundation.org",
    logo: "https://www.savedsouls-foundation.org/logo.png",
    description: "Animal rescue sanctuary in Thailand rescuing dogs and cats from the illegal dog meat trade and the streets.",
    foundingDate: "2010",
    address: {
      "@type": "PostalAddress",
      streetAddress: "133 Ban Khok Ngam",
      addressLocality: "Ban Fang",
      addressRegion: "Khon Kaen",
      postalCode: "40270",
      addressCountry: "TH",
    },
    sameAs: [
      "https://www.facebook.com/savedsoulsfoundation",
      "https://www.instagram.com/savedsoulsfoundation",
    ],
  };

  const localeFontClass =
    locale === "ko"
      ? notoSansKr.className
      : locale === "ja"
        ? notoSansJp.className
        : locale === "zh-TW"
          ? notoSansTc.className
          : locale === "zh"
            ? notoSansSc.className
            : undefined;

  return (
    <RootDocument locale={locale}>
    <NextIntlClientProvider key={locale} locale={locale} messages={clientMessages}>
      <HtmlLangSync />
      <div className={localeFontClass}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense fallback={null}>
        <AuthErrorRedirect />
      </Suspense>
      <ImpactTicker />
      {children}
      <ExitIntentPopup />
      <HolidayPopup />
      <FeedingPopup />
      <CookieConsent />
      <ThemeRoot />
      </div>
    </NextIntlClientProvider>
    </RootDocument>
  );
}