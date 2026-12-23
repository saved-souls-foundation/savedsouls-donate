import type { NextConfig } from "next";
import path from "path";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");


// canonical + hreflang als HTTP Link-header (Google ondersteunt dit), zodat de layouts geen headers() nodig hebben
// en de publieke pagina's statisch uit de cache komen.
const SITE = "https://www.savedsouls-foundation.org";
const HREFLANG_LOCALES = ["nl", "en", "es", "ru", "th", "de", "de-CH", "fr", "pl", "sv", "cs", "ko", "ja", "da", "no", "zh-TW", "it", "pt-BR", "zh", "ms", "vi"];
const LOCALE_RE = "nl|en|pt-BR|de-CH|de|es|th|ru|fr|pl|sv|cs|ko|ja|da|no|zh-TW|it|zh|ms|vi";
// Deze pagina's bestaan niet in elke taal en zetten hun canonical/hreflang zelf in de HTML
const OWN_CANONICAL = "(?!blog/|news/|(?:assistance-dogs|medical-fund)$|feeding-guide(?:/|$)|adopt/(?:dog|cat|dogs|cats|puppies)(?:/|$))";
function seoLinkHeader(rest: string) {
  const parts = [`<${SITE}/:locale${rest}>; rel="canonical"`];
  for (const l of HREFLANG_LOCALES) parts.push(`<${SITE}/${l}${rest}>; rel="alternate"; hreflang="${l}"`);
  parts.push(`<${SITE}/en${rest}>; rel="alternate"; hreflang="x-default"`);
  return parts.join(", ");
}

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  experimental: {
    // Uit om "Persisting failed" / SST-writefouten te voorkomen (Turbopack cache)
    turbopackFileSystemCacheForDev: false,
  },
  async redirects() {
    return [
      { source: "/pressПресса", destination: "/nl/press", permanent: true },
      {
        source: "/:locale(nl|en|pt-BR|de-CH|de|es|th|ru|fr|pl|sv|cs|ko|ja|da|no|zh-TW|it)/partners/layan-vet-bedankt",
        destination: "/:locale/partners/bedankt-donatiebox-medespelers",
        permanent: true,
      },
      {
        source: "/partners/layan-vet-bedankt",
        destination: "/nl/partners/bedankt-donatiebox-medespelers",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.savedsouls-foundation.com" }],
        destination: "https://www.savedsouls-foundation.org/:path*",
        permanent: true,
      },
    ];
  },
  // Cache voor build-bestanden (hashes in naam → veilig lang cachen, geen stale content)
  async headers() {
    return [
      { source: `/:locale(${LOCALE_RE})`, headers: [{ key: "Link", value: seoLinkHeader("") }] },
      { source: `/:locale(${LOCALE_RE})/:path(${OWN_CANONICAL}.+)`, headers: [{ key: "Link", value: seoLinkHeader("/:path") }] },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google.com https://www.google-analytics.com https://analytics.google.com https://www.paypal.com https://challenges.cloudflare.com https://googleads.g.doubleclick.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https: https://www.google.com https://www.google.nl https://www.google.de https://www.google.co.uk https://www.google.fr https://www.google.es https://www.google.it https://www.google.be https://www.google.ca https://www.google.com.au https://www.google.co.th https://www.google.co.id https://www.google.co.jp https://www.google.co.kr https://www.google.com.sg https://www.google.com.my https://www.google.com.ph https://www.google.com.vn https://www.google.co.in https://www.google.com.br https://www.google.co.za https://www.google.pl https://www.google.se https://www.google.dk https://www.google.no https://www.google.ch https://www.google.at https://www.google.pt https://www.google.ie https://www.google.com.mx https://googleads.g.doubleclick.net; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com https://challenges.cloudflare.com https://pagead2.googlesyndication.com https://www.google.com https://www.google.nl https://www.google.de https://www.google.co.uk https://www.google.fr https://www.google.es https://www.google.it https://www.google.be https://www.google.ca https://www.google.com.au https://www.google.co.th https://www.google.co.id https://www.google.co.jp https://www.google.co.kr https://www.google.com.sg https://www.google.com.my https://www.google.com.ph https://www.google.com.vn https://www.google.co.in https://www.google.com.br https://www.google.co.za https://www.google.pl https://www.google.se https://www.google.dk https://www.google.no https://www.google.ch https://www.google.at https://www.google.pt https://www.google.ie https://www.google.com.mx https://stats.g.doubleclick.net https://googleads.g.doubleclick.net https://ad.doubleclick.net https://*.doubleclick.net; frame-src 'self' https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com https://www.paypal.com https://challenges.cloudflare.com; media-src 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              'camera=(), microphone=(), geolocation=(), payment=(self "https://www.paypal.com"), usb=(), interest-cohort=()',
          },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    remotePatterns: [
      { protocol: "https", hostname: "db.savedsouls-foundation.org", pathname: "/**" },
      { protocol: "https", hostname: "ae-pic-a1.aliexpress-media.com", pathname: "/**" },
      { protocol: "https", hostname: "oaeoowdeimccmevmjocv.supabase.co", pathname: "/**" },
    ],
  },
};

export default withNextIntl(nextConfig);
