import { setRequestLocale } from "next-intl/server";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string; slug: string }>;
};

/** Pagina wordt bij eerste bezoek gebouwd en daarna uit de cache geserveerd. */
export function generateStaticParams() {
  return [];
}

export default async function BlogPostLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <>{children}</>;
}
