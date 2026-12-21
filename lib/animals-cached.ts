import { unstable_cache } from "next/cache";
import { ANIMALS_CACHE_TAG, ANIMALS_REVALIDATE_SECONDS, fetchAnimalsFromApi, type AnimalRecord } from "@/lib/animals-api";

/** Dieren voor server-pagina's; zelfde cache als /api/animals/full. */
export const getCachedAnimals = unstable_cache(fetchAnimalsFromApi, ["api-animals-full"], {
  revalidate: ANIMALS_REVALIDATE_SECONDS,
  tags: [ANIMALS_CACHE_TAG],
});

/** Jonger dan één jaar: de API geeft dan een leeftijd in maanden. */
export const isUnderOneYear = (a: Pick<AnimalRecord, "age">) => a.age.includes("month") || a.age === "~1 year";

/** Verhaal lang genoeg om de profielpagina als eigen pagina in Google te zetten. */
export const isIndexableProfile = (a: AnimalRecord) => (a.story ?? "").trim().length >= 200;
