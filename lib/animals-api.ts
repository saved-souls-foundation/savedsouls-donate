/**
 * Fetches dogs and cats from the external Saved Souls database API.
 * Used by /api/animals (slim), /api/animals/full, sitemap, spotlight.
 * API's blijven op de oude .org site (db.savedsouls-foundation.org).
 */

const DOGS_API = "https://db.savedsouls-foundation.org/api/dogs.php";
const CATS_API = "https://db.savedsouls-foundation.org/api/cats.php";
const PER_PAGE = 100;

/** Cache-tag voor on-demand revalidate via POST /api/revalidate. */
export const ANIMALS_CACHE_TAG = "animals";
export const ANIMALS_REVALIDATE_SECONDS = 604800;

export interface AnimalRecord {
  id: string;
  name: string;
  thaiName: string;
  type: "dog" | "cat";
  gender: "male" | "female";
  age: string;
  size: "small" | "medium" | "large";
  image: string;
  images: string[];
  story?: string;
}

/** Lichte payload voor /api/animals (bandbreedte). */
export type AnimalRecordSlim = {
  id: string;
  name: string;
  gender: "male" | "female";
  age: string;
  size: "small" | "medium" | "large";
  image: string;
};

export function toSlimAnimalRecord(a: AnimalRecord): AnimalRecordSlim {
  return {
    id: a.id,
    name: a.name,
    gender: a.gender,
    age: a.age,
    size: a.size,
    image: a.image,
  };
}

type RawAnimalRecord = {
  id: number;
  name?: string;
  gender?: string;
  image?: string;
  images?: string[];
  adoption_story?: string;
  weight?: number;
  date_of_birth?: string;
  status?: unknown;
  available?: unknown;
  adopted?: unknown;
  deceased?: unknown;
  is_active?: unknown;
};

/**
 * Defensief filter voor latere PHP-velden. Zonder status/available/adopted/deceased/is_active
 * blijft het record staan (huidig gedrag). Herkende uitsluitingen:
 * - status: adopted, adopted_out, geadopteerd, deceased, overleden, dead, died,
 *   inactive, inactief, unavailable, not_available, "not available"
 * - available / is_active: false, 0, "false", "no", "0"
 * - adopted / deceased: true, 1, "true", "yes", "1"
 */
const EXCLUDED_STATUS = new Set([
  "adopted",
  "adopted_out",
  "geadopteerd",
  "deceased",
  "overleden",
  "dead",
  "died",
  "inactive",
  "inactief",
  "unavailable",
  "not_available",
  "not available",
]);

function isTruthyFlag(value: unknown): boolean {
  if (value === true || value === 1) return true;
  if (typeof value === "string") {
    const s = value.trim().toLowerCase();
    return s === "true" || s === "yes" || s === "1";
  }
  return false;
}

function isFalsyFlag(value: unknown): boolean {
  if (value === false || value === 0) return true;
  if (typeof value === "string") {
    const s = value.trim().toLowerCase();
    return s === "false" || s === "no" || s === "0";
  }
  return false;
}

function isListedForAdoption(record: RawAnimalRecord): boolean {
  const hasStatusField =
    "status" in record ||
    "available" in record ||
    "adopted" in record ||
    "deceased" in record ||
    "is_active" in record;
  if (!hasStatusField) return true;

  if (record.status != null) {
    const s = String(record.status).trim().toLowerCase();
    if (EXCLUDED_STATUS.has(s)) return false;
  }
  if ("available" in record && record.available != null && isFalsyFlag(record.available)) {
    return false;
  }
  if ("adopted" in record && isTruthyFlag(record.adopted)) return false;
  if ("deceased" in record && isTruthyFlag(record.deceased)) return false;
  if ("is_active" in record && record.is_active != null && isFalsyFlag(record.is_active)) {
    return false;
  }
  return true;
}

async function fetchAllPages(baseUrl: string): Promise<RawAnimalRecord[]> {
  const all: RawAnimalRecord[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const url = `${baseUrl}?page=${page}&per_page=${PER_PAGE}`;
    const res = await fetch(url, {
      next: { revalidate: ANIMALS_REVALIDATE_SECONDS, tags: [ANIMALS_CACHE_TAG] },
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json();
    const data = json.data || [];
    const pagination = json.pagination || {};
    all.push(...data);
    hasMore = pagination.current_page < pagination.total_pages;
    page++;
  }
  return all.filter(isListedForAdoption);
}

function parseName(fullName: string): { name: string; thaiName: string } {
  const parts = fullName.split(" / ");
  return {
    name: (parts[0] || fullName).trim(),
    thaiName: (parts[1] || "").trim(),
  };
}

function toGender(g: string): "male" | "female" {
  return (g || "").toLowerCase() === "female" ? "female" : "male";
}

function weightToSize(weight: number | undefined): "small" | "medium" | "large" {
  if (!weight || weight <= 0) return "medium";
  if (weight < 10) return "small";
  if (weight <= 20) return "medium";
  return "large";
}

function formatAge(dateOfBirth: string | undefined): string {
  if (!dateOfBirth) return "Unknown";
  try {
    const birth = new Date(dateOfBirth);
    if (isNaN(birth.getTime())) return "Unknown";
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    const monthDiff = now.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) years--;
    if (years < 0) return "Unknown";
    if (years === 0) {
      const months = Math.max(0, (now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24 * 30));
      return months < 12 ? `~${Math.round(months)} months` : "~1 year";
    }
    return years === 1 ? "1 year" : `${years} years`;
  } catch {
    return "Unknown";
  }
}

export async function fetchAnimalsFromApi(): Promise<{ dogs: AnimalRecord[]; cats: AnimalRecord[] }> {
  const [rawDogs, rawCats] = await Promise.all([
    fetchAllPages(DOGS_API),
    fetchAllPages(CATS_API),
  ]);

  const dogs: AnimalRecord[] = rawDogs.map((d) => {
    const { name, thaiName } = parseName(d.name || "");
    const images = Array.isArray(d.images) && d.images.length > 0 ? d.images : (d.image ? [d.image] : []);
    return {
      id: String(d.id),
      name,
      thaiName,
      type: "dog" as const,
      gender: toGender(d.gender || ""),
      age: formatAge(d.date_of_birth),
      size: weightToSize(d.weight),
      image: d.image || images[0] || "",
      images,
      story: d.adoption_story || "",
    };
  });

  const cats: AnimalRecord[] = rawCats.map((c) => {
    const { name, thaiName } = parseName(c.name || "");
    const images = Array.isArray(c.images) && c.images.length > 0 ? c.images : (c.image ? [c.image] : []);
    return {
      id: String(c.id),
      name,
      thaiName,
      type: "cat" as const,
      gender: toGender(c.gender || ""),
      age: formatAge(c.date_of_birth),
      size: weightToSize(c.weight),
      image: c.image || images[0] || "",
      images,
      story: c.adoption_story || "",
    };
  });

  return { dogs, cats };
}

/** Primaire foto-URL voor e-mail / UI; null als ID onbekend of fetch faalt. */
export async function getPrimaryImageUrlForAnimalId(animalId: string): Promise<string | null> {
  const id = animalId?.trim();
  if (!id) return null;
  try {
    const { dogs, cats } = await fetchAnimalsFromApi();
    const all = [...dogs, ...cats];
    const found = all.find((a) => String(a.id) === String(id));
    if (!found) return null;
    const url = (found.images?.[0] || found.image || "").trim();
    return url.length > 0 ? url : null;
  } catch {
    return null;
  }
}
