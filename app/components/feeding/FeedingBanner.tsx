import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { feedingLink } from "@/lib/theme-links";

/** Verwijzing naar de voedingsgids; toont niets in talen waarvoor de gids niet bestaat. */
export default function FeedingBanner({ locale }: { locale: string }) {
  const link = feedingLink(locale);
  if (!link) return null;
  return (
    <Link href={link.href} className="group relative mb-12 flex min-h-56 items-end overflow-hidden rounded-2xl bg-black text-white">
      <Image src="/feeding/hero-dog.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover object-[50%_30%] transition-transform duration-500 group-hover:scale-[1.03]" />
      <span className="relative w-full bg-gradient-to-t from-black via-black/80 to-transparent px-6 pb-6 pt-24">
        <span className="block text-2xl font-bold">{link.label}</span>
        <span className="mt-1 block text-lg text-white/90">{link.description}</span>
      </span>
    </Link>
  );
}
