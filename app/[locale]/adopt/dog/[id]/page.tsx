import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCachedAnimals } from "@/lib/animals-cached";
import { animalJsonLd, animalMetadata } from "@/lib/animal-seo";
import DogDetail from "./DogDetail";

type Props = { params: Promise<{ locale: string; id: string }> };

export const revalidate = 604800;

const find = async (id: string) => (await getCachedAnimals()).dogs.find((a) => a.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const dog = await find(id);
  return dog ? animalMetadata(dog) : { robots: { index: false } };
}

export default async function DogPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const dog = await find(id);
  if (!dog) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: animalJsonLd(dog) }} />
      <DogDetail dog={dog} />
    </>
  );
}
