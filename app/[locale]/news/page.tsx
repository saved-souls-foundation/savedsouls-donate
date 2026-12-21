import { permanentRedirect } from "next/navigation";

/** Het overzicht van al het nieuws staat op het blog. */
export default async function NewsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  permanentRedirect(`/${locale}/blog`);
}
