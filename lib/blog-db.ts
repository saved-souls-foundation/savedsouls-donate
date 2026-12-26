import { unstable_cache } from "next/cache";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { toDbPost, type DbPost } from "@/lib/blog-posts";

/** Opgeslagen titels zijn vaak afgekapt ("… Ve..."); de volledige titel staat dan als eerste regel in de tekst. */
function splitTitle(titel: string, inhoud: string): { title: string; body: string } {
  const clean = (s: string) => s.replace(/^#+\s*/, "").replace(/\*\*/g, "").trim();
  const stem = clean(titel.split("\n")[0]).replace(/(\.\.\.|…)$/, "").trim();
  const [first, ...rest] = inhoud.trim().split("\n");
  const firstLine = clean(first ?? "");
  if (!stem || !firstLine.startsWith(stem)) return { title: stem || firstLine || "Blog", body: inhoud };
  let title = firstLine;
  // Rijtjes zoekwoorden achter de titel horen er niet bij
  if (title.length > 110) title = title.split(/(?<=[!?])\s|\.\s|;\s/)[0];
  if (title.length > 140) title = `${title.slice(0, title.lastIndexOf(" ", 100))}…`;
  const restBody = rest.join("\n").trim();
  // Een lange eerste regel is geen titel maar al het artikel zelf
  return { title, body: restBody && firstLine.length <= 300 ? restBody : inhoud };
}

async function fetchPublishedPosts(): Promise<DbPost[]> {
  if (!isSupabaseAdminConfigured()) return [];
  const { data, error } = await createAdminClient()
    .from("posts")
    .select("id, slug, titel, inhoud, gepubliceerd_op, category, hero_image")
    .in("status", ["published", "Gepubliceerd"])
    .not("gepubliceerd_op", "is", null)
    .order("gepubliceerd_op", { ascending: false });
  if (error) throw new Error(`posts: ${error.message}`);
  return (data ?? []).map((row) => {
    const { title, body } = splitTitle(row.titel ?? "", row.inhoud ?? "");
    return toDbPost({ ...row, titel: title, inhoud: body });
  });
}

const getCachedPosts = unstable_cache(fetchPublishedPosts, ["blog-published-posts"], { revalidate: 604800, tags: ["blog"] });

export async function getDbPosts(): Promise<DbPost[]> {
  return getCachedPosts();
}

export async function getDbPost(slug: string): Promise<DbPost | undefined> {
  return (await getCachedPosts()).find((p) => p.slug === slug || p.id === slug);
}
