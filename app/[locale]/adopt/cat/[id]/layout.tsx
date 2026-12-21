import { setRequestLocale } from "next-intl/server";

/** Pagina wordt bij eerste bezoek gebouwd en daarna uit de cache geserveerd. */
export function generateStaticParams() {
  return [];
}

export default async function AdoptCatProfileLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return children;
}
