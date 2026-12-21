import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { NewsLang } from "@/data/world-news";
import { ARTICLE_UI } from "@/lib/news";
import type { Theme } from "@/lib/themes";

const heading = "mb-3 mt-10 text-2xl font-bold text-[#0a2a9c] dark:text-sky-300";
const text = "mb-4 text-lg leading-relaxed text-stone-700 dark:text-stone-300";
const link = "font-semibold text-[#0069a8] underline underline-offset-4 hover:no-underline dark:text-sky-400";

/** Hoofdstukken, foto's, vragen, bronnen en links van een thema. `nested`: onder een eigen h2. */
export default function ThemeSections({ theme, lang, nested }: { theme: Theme; lang: NewsLang; nested?: boolean }) {
  const Heading = nested ? "h3" : "h2";
  const Question = nested ? "h4" : "h3";
  const c = theme.text[lang];
  const ui = ARTICLE_UI[lang];
  return (
    <>
      {c.sections.map((section, i) => {
        const at = theme.images.findIndex((img) => img.after === i);
        const img = theme.images[at];
        return (
          <section key={section.h}>
            <Heading className={heading}>{section.h}</Heading>
            {section.p.map((p) => <p key={p} className={text}>{p}</p>)}
            {section.list && (
              <ul className="mb-4 space-y-3 border-l-4 border-[#9dc3e6] pl-5">
                {section.list.map(([term, description]) => (
                  <li key={term} className="text-lg leading-relaxed text-stone-700 dark:text-stone-300">
                    <strong className="text-stone-900 dark:text-stone-100">{term}</strong> {description}
                  </li>
                ))}
              </ul>
            )}
            {img && <Image src={img.src} alt={c.alts[at]} width={img.width} height={img.height} className="mt-6 h-auto w-full rounded-xl" sizes="(max-width: 768px) 100vw, 736px" />}
          </section>
        );
      })}

      <section>
        <Heading className={heading}>{ui.faq}</Heading>
        {c.faq.map(({ q, a }) => (
          <div key={q} className="mb-5">
            <Question className="mb-1 text-lg font-bold text-stone-900 dark:text-stone-100">{q}</Question>
            <p className="text-lg leading-relaxed text-stone-700 dark:text-stone-300">{a}</p>
          </div>
        ))}
        <p className="text-stone-600 dark:text-stone-400">{ui.check}</p>
      </section>

      <nav aria-label={ui.related}>
        <Heading className={heading}>{ui.related}</Heading>
        <ul className="space-y-3">
          {theme.links.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.label[lang]}</Link></li>)}
        </ul>
      </nav>

      <section>
        <Heading className={heading}>{ui.sources}</Heading>
        <ul className="space-y-2">
          {theme.sources.map((s) => (
            <li key={s.url} className="break-words">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>{s.name}</a>{" "}
              <span className="text-stone-600 dark:text-stone-400">{new URL(s.url).hostname.replace("www.", "")}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
