import type { Metadata } from "next";

import { routing } from "@/i18n/routing";

export const SITE_URL = "https://www.savedsouls-foundation.org";
const BASE_URL = SITE_URL;

/**
 * Genereert hreflang-alternates voor meertalige SEO.
 * @param pathWithoutLocale - Pad zonder locale, bijv. "/donate" of "/"
 * @param currentLocale - Huidige locale voor canonical URL
 */
export function alternatesForPath(
  pathWithoutLocale: string,
  currentLocale: string,
  /** Alleen de talen waarin de pagina echt bestaat. */
  locales: readonly string[] = routing.locales
): Metadata["alternates"] {
  const path = pathWithoutLocale === "/" ? "" : pathWithoutLocale.startsWith("/") ? pathWithoutLocale : `/${pathWithoutLocale}`;
  const pathSegment = path === "" ? "" : path;
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[locale] = `${BASE_URL}/${locale}${pathSegment}`;
  }
  languages["x-default"] = `${BASE_URL}/en${pathSegment}`;
  return {
    canonical: `${BASE_URL}/${currentLocale}${pathSegment}`,
    languages,
  };
}
