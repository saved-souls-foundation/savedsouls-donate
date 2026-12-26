import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCachedAnimals } from "@/lib/animals-cached";
import { animalJsonLd, animalMetadata } from "@/lib/animal-seo";
import CatDetail from "./CatDetail";

type Props = { params: Promise<{ locale: string; id: string }> };

export const revalidate = 604800;

const find = async (id: string) => (await getCachedAnimals()).cats.find((a) => a.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const cat = await find(id);
  return cat ? animalMetadata(cat) : { robots: { index: false } };
}

export default async function CatPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const cat = await find(id);
  if (!cat) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: animalJsonLd(cat) }} />
      <CatDetail cat={cat} />
    </>
  );
}
