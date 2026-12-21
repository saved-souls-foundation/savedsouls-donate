"use client";

import { Fragment, useState, useMemo, type ReactNode } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations, useLocale } from "next-intl";
import ParallaxPage from "@/app/components/ParallaxPage";
import Footer from "@/app/components/Footer";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import { getAllBlogPosts, isFacebookPost, isDbPost, type BlogPostOrFacebook } from "@/lib/blog-posts";
import { WORLD_NEWS, donateCard, newsLang, newsUi, type DonateTopic } from "@/data/world-news";

function formatDate(dateStr: string, locale: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getPostTitle(post: BlogPostOrFacebook, t: (key: string) => string): string {
  if (isFacebookPost(post)) {
    const firstLine = post.message.split("\n")[0]?.trim();
    return firstLine || "Update van Facebook";
  }
  if (isDbPost(post)) return post.titel?.trim().split("\n")[0].replace(/^#+\s*/, "") || "Blog";
  return t(`posts.${post.slug}.title`);
}

function getPostExcerpt(post: BlogPostOrFacebook, t: (key: string) => string): string {
  if (isFacebookPost(post)) return post.excerpt;
  if (isDbPost(post)) {
    const text = post.inhoud?.replace(/<[^>]+>/g, "").trim() ?? "";
    return text.length > 160 ? `${text.slice(0, 160)}…` : text;
  }
  return t(`posts.${post.slug}.excerpt`);
}

const FACEBOOK_URL = "https://www.facebook.com/SavedSoulsFoundation";
const PAGE_SIZE = 9;

type Tab = "all" | "world" | "facebook" | "stories";

const isFromFacebook = (post: BlogPostOrFacebook) =>
  isFacebookPost(post) || (isDbPost(post) && post.category === "facebook");

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-6 border-l-4 border-[#9dc3e6] pl-3 text-2xl font-bold text-[#0a2a9c] dark:text-sky-300 md:text-3xl">
      {children}
    </h2>
  );
}

function DonateCard({ topic, locale }: { topic: DonateTopic; locale: string }) {
  const card = donateCard(locale, topic);
  return (
    <aside className="flex flex-col overflow-hidden rounded-xl border border-[#cfe3f5] bg-[#eaf3fb] text-[#0a2a9c] dark:border-stone-700 dark:bg-stone-800 dark:text-sky-200">
      <div className="relative aspect-[16/10]">
        <Image src={card.image} alt="" fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px" />
      </div>
      <div className="flex flex-1 flex-col items-start p-5">
        <h3 className="text-xl font-bold leading-snug">{card.title}</h3>
        <p className="mb-5 mt-2 text-stone-700 dark:text-stone-300">{card.text}</p>
        <TrackedDonateLink
          href="/donate"
          className="mt-auto inline-flex min-h-11 items-center rounded-lg bg-[#ff7a00] px-5 font-bold text-[#06164f] transition-colors hover:bg-[#ff9330]"
        >
          {card.button}
        </TrackedDonateLink>
      </div>
    </aside>
  );
}

/** Plek in het wereldnieuws waar een donatieblok na komt. */
const DONATE_AFTER: Record<number, DonateTopic> = { 1: "food", 4: "care" };

type Props = {
  initialPosts: BlogPostOrFacebook[];
  /** Samenvatting per nieuwsbericht, in de taal van de bezoeker. */
  newsSummaries: Record<string, string>;
};

export default function BlogClient({ initialPosts, newsSummaries }: Props) {
  const t = useTranslations("blog");
  const locale = useLocale();
  const lang = newsLang(locale);
  const ui = newsUi(locale);
  const dbPosts = initialPosts;
  const [tab, setTab] = useState<Tab>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { facebook, stories } = useMemo(() => {
    const merged = [...getAllBlogPosts(), ...dbPosts].sort((a, b) => b.date.localeCompare(a.date));
    return {
      facebook: merged.filter(isFromFacebook),
      stories: merged.filter((p) => !isFromFacebook(p)),
    };
  }, [dbPosts]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "all", label: ui.tabAll },
    { id: "world", label: ui.tabWorld },
    { id: "facebook", label: ui.tabFacebook },
    { id: "stories", label: ui.tabStories },
  ];

  const renderPost = (post: BlogPostOrFacebook) => {
    const image = post.listingImage ?? post.heroImage;
    const excerpt = getPostExcerpt(post, t);
    return (
      <Link
        key={isDbPost(post) ? post.id : post.slug}
        href={`/blog/${post.slug}`}
        className="group flex flex-col overflow-hidden rounded-xl border border-sky-200 bg-white transition-colors hover:border-[#0090e3] dark:border-stone-700 dark:bg-stone-900"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-sky-100 dark:bg-stone-800">
          <Image
            src={image}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
          />
        </div>
        <div className="flex flex-1 flex-col p-5">
          <time dateTime={post.date} className="text-sm text-stone-600 dark:text-stone-400">
            {formatDate(post.date, locale)}
          </time>
          <h3 className="mt-1 line-clamp-3 text-lg font-bold leading-snug text-[#0a2a9c] group-hover:underline dark:text-sky-300">
            {getPostTitle(post, t)}
          </h3>
          {excerpt && <p className="mt-2 line-clamp-3 text-stone-700 dark:text-stone-300">{excerpt}</p>}
        </div>
      </Link>
    );
  };

  const renderSection = (id: "facebook" | "stories", title: string, posts: BlogPostOrFacebook[]) => {
    const limit = tab === "all" ? (id === "facebook" ? 6 : 3) : visibleCount;
    return (
      <section className="mb-14">
        <SectionTitle>{title}</SectionTitle>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Het donatieblok neemt één plek in, zodat de rijen vol blijven */}
          {posts.slice(0, id === "facebook" ? limit - 1 : limit).map((post, i) => (
            <Fragment key={post.slug}>
              {renderPost(post)}
              {id === "facebook" && i === 2 && <DonateCard topic="home" locale={locale} />}
            </Fragment>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {posts.length > (id === "facebook" ? limit - 1 : limit) && (
            <button
              type="button"
              onClick={() => {
                if (tab === "all") { setTab(id); setVisibleCount(PAGE_SIZE); }
                else setVisibleCount((n) => n + PAGE_SIZE);
              }}
              className="min-h-11 rounded-lg bg-[#0a2a9c] px-5 font-semibold text-white hover:bg-[#0b38d1]"
            >
              {ui.more}
            </button>
          )}
          {id === "facebook" && (
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0a2a9c] underline underline-offset-4 dark:text-sky-300">
              {ui.follow}
            </a>
          )}
        </div>
      </section>
    );
  };

  return (
    <ParallaxPage backgroundImage="/savedsoul-logo-bg.webp" overlayClassName="bg-sky-50/95 dark:bg-stone-950/95">
      <header className="relative overflow-hidden bg-[#eaf3fb] text-[#0a2a9c] dark:bg-stone-900 dark:text-sky-200">
        <div className="relative h-56 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-1/2">
          <Image src="/dog-wheelchair-small.webp" alt="" fill priority className="object-cover object-[50%_30%]" sizes="(max-width: 768px) 100vw, 50vw" />
          <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-[#eaf3fb] to-transparent dark:from-stone-900 to-45% md:block" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-8 md:pb-16 md:pt-20">
         <div className="md:max-w-[52%]">
          <h1 className="text-4xl leading-tight lg:text-6xl">{ui.heading}</h1>
          <p className="mt-3 max-w-2xl text-lg text-stone-700 dark:text-stone-300">{ui.intro}</p>
          <div role="group" aria-label={ui.filter} className="mt-7 flex flex-wrap gap-2">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => { setTab(id); setVisibleCount(PAGE_SIZE); }}
                className={`min-h-11 rounded-lg px-4 font-semibold transition-colors ${
                  tab === id ? "bg-[#0a2a9c] text-white" : "border border-[#9dc3e6] bg-white text-[#0a2a9c] hover:bg-[#d6e8f7]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
         </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12">
        {(tab === "all" || tab === "world") && (
          <section className="mb-14">
            <SectionTitle>{ui.worldTitle}</SectionTitle>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {WORLD_NEWS.map((item, i) => (
                <Fragment key={item.id}>
                <article
                  id={item.id}
                  className="flex scroll-mt-28 flex-col overflow-hidden rounded-xl border border-sky-200 bg-white target:border-[#0a2a9c] target:ring-2 target:ring-[#0a2a9c] dark:border-stone-700 dark:bg-stone-900"
                >
                  <div className="relative aspect-[16/10] bg-sky-100 dark:bg-stone-800">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                      <span aria-hidden>{item.flag} </span>
                      {item.region[lang]}, <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
                    </p>
                    <h3 className="mt-1 text-xl font-bold leading-snug text-[#0a2a9c] dark:text-sky-300"><Link href={`/news/${item.id}`} className="underline-offset-4 hover:underline">{item.title[lang]}</Link></h3>
                    <p className="mt-2 text-stone-700 dark:text-stone-300">{newsSummaries[item.id]}</p>
                    <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
                      {ui.source}: {[...new Set(item.sources.map((s) => s.name))].join(", ")}
                    </p>
                  </div>
                </article>
                {DONATE_AFTER[i] && <DonateCard topic={DONATE_AFTER[i]} locale={locale} />}
                </Fragment>
              ))}
            </div>
            <p className="mt-4 text-sm text-stone-600 dark:text-stone-400">{ui.photoNote}</p>
          </section>
        )}
        {(tab === "all" || tab === "facebook") && renderSection("facebook", ui.facebookTitle, facebook)}
        {(tab === "all" || tab === "stories") && renderSection("stories", ui.storiesTitle, stories)}

        <div className="text-center">
          <TrackedDonateLink
            href="/donate"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#ff7a00] px-8 py-4 font-bold text-[#06164f] transition-colors hover:bg-[#ff9330]"
          >
            {t("ctaDonate")}
          </TrackedDonateLink>
        </div>
      </main>
      <Footer />
    </ParallaxPage>
  );
}
