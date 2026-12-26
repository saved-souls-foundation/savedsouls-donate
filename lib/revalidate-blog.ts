import { revalidateTag } from "next/cache";

/** Aanroepen na elke wijziging in `posts`, zodat de blog niet op de wekelijkse verversing hoeft te wachten. */
export function refreshBlogCache(): void {
  revalidateTag("blog", "max");
}
