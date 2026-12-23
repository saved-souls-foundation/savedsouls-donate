import Image from "next/image";
import { Anuphan } from "next/font/google";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import SiteHeader from "@/app/components/SiteHeader";
import Footer from "@/app/components/Footer";
import TrackedDonateLink from "@/app/components/TrackedDonateLink";
import { FOODS } from "@/data/feeding/foods";
import type { Section, Topic } from "@/data/feeding/types";
import { FEEDING_UI, fill, type FeedingUi } from "@/data/feeding/ui";
import { SOURCES, TOPICS, TOPIC_IMAGES, feedingJsonLd, feedingLang, feedingPage, feedingPath, type FeedingLang } from "@/lib/feeding";
import BowlCalculator, { type Animal } from "./BowlCalculator";
import FeedingExperience from "./FeedingExperience";
import FoodFinder from "./FoodFinder";
import PhotoPins from "./PhotoPins";
import RefeedPlan from "./RefeedPlan";
import s from "./Feeding.module.css";

const thaiFont = Anuphan({ subsets: ["thai", "latin"], weight: "variable", display: "swap", preload: false });

function Block({ section }: { section: Section }) {
  const { id, h, p, list, steps, table } = section;
  return (
    <section id={id} className={id === "emergency" ? s.urgent : s.section}>
      <h2>{h}</h2>
      {p?.map((text) => <p key={text}>{text}</p>)}
      {list && <dl className={s.terms}>{list.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>}
      {steps && <ol className={s.steps}>{steps.map((text) => <li key={text}><span>{text}</span></li>)}</ol>}
      {table && (
        <div className={s.tableBox} tabIndex={0} role="region" aria-label={h}>
          <table>
            <thead><tr>{table.head.map((c, i) => (c ? <th key={i} scope="col">{c}</th> : <td key={i} />))}</tr></thead>
            <tbody>{table.rows.map((row) => <tr key={row[0]}>{row.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Tool({ topic, lang, ui }: { topic: Topic; lang: FeedingLang; ui: FeedingUi }) {
  if (topic === "dogs" || topic === "cats") {
    const animal: Animal = topic === "dogs" ? "dog" : "cat";
    return (
      <section className={s.section} id="portion">
        <h2>{ui.calcTitle[animal]}</h2>
        <p className={s.sub}>{ui.calcIntro}</p>
        <BowlCalculator animal={animal} ui={ui} />
        <p className={`${s.small} ${s.note}`}>{ui.calcNote}</p>
      </section>
    );
  }
  if (topic === "can-dogs-eat" || topic === "can-cats-eat") {
    const animal: Animal = topic === "can-dogs-eat" ? "dog" : "cat";
    return (
      <>
        <FoodFinder animal={animal} lang={lang} ui={ui} />
        <p className={s.links}><Link href={feedingPath(animal === "dog" ? "can-cats-eat" : "can-dogs-eat")}>{ui.otherAnimal[animal]}</Link></p>
      </>
    );
  }
  if (topic === "hungry-street-dogs") return <RefeedPlan ui={ui} />;
  const b = ui.boardPins;
  return (
    <section className={s.section}>
      <h2>{ui.boardTitle}</h2>
      <p className={s.sub} style={{ marginBottom: 24 }}>{ui.boardIntro}</p>
      <PhotoPins full src="/feeding/board.webp" width={2000} height={1200} alt={Object.values(b).map((i) => i.name).join(", ")} labels={ui.verdict} hint={ui.pinHint}
        pins={[
          { id: "onion", x: 85, y: 31, v: "no", ...b.onion },
          { id: "garlic", x: 21, y: 73, v: "no", ...b.garlic },
          { id: "carrot", x: 27, y: 48, v: "ok", ...b.carrot },
          { id: "celery", x: 38, y: 21, v: "ok", ...b.celery },
        ]} />
    </section>
  );
}

function Guides({ lang, ui, skip }: { lang: FeedingLang; ui: FeedingUi; skip?: Topic }) {
  return (
    <section className={s.block}>
      <div className={s.wrap}>
        <h2>{skip ? ui.more : ui.guidesTitle}</h2>
        <div className={s.guides}>
          {TOPICS.filter((t) => t !== skip).map((t) => {
            const page = feedingPage(lang, t);
            const img = TOPIC_IMAGES[t];
            return (
              <Link key={t} href={feedingPath(t)} className={s.guide}>
                <Image src={img.src} alt="" fill sizes="(max-width: 900px) 100vw, 600px" style={{ objectPosition: img.position }} />
                <div><h3>{page.nav}</h3><p>{page.card}</p></div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Help({ ui }: { ui: FeedingUi }) {
  const button = `${s.btn} ${s.primary}`;
  return (
    <section className={s.help}>
      <h2>{ui.help}</h2>
      <div className={s.doors}>
        <div className={s.door}>
          <Image src="/dog-reaching.webp" alt="" fill sizes="(max-width: 900px) 100vw, 34vw" />
          <div><h3>{ui.adoptTitle}</h3><p>{ui.adoptText}</p><Link href="/adopt" className={button}>{ui.adopt}</Link></div>
        </div>
        <div className={s.door}>
          <Image src="/shelter-food.webp" alt="" fill sizes="(max-width: 900px) 100vw, 34vw" />
          <div><h3>{ui.donateTitle}</h3><p>{ui.donateText}</p><TrackedDonateLink href="/donate" className={button}>{ui.donate}</TrackedDonateLink></div>
        </div>
        <div className={s.door}>
          <Image src="/themes/volunteer-comfort.webp" alt="" fill sizes="(max-width: 900px) 100vw, 34vw" />
          <div><h3>{ui.volunteerTitle}</h3><p>{ui.volunteerText}</p><Link href="/volunteer" className={button}>{ui.volunteer}</Link></div>
        </div>
      </div>
    </section>
  );
}

export default async function FeedingPage({ params, topic }: { params: Promise<{ locale: string }>; topic?: Topic }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = feedingLang(locale);
  const ui = FEEDING_UI[lang];
  const page = feedingPage(lang, topic);
  const hub = feedingPage(lang);

  // De bekendste vragen uit de voedselchecker ook als vraag en antwoord voor zoekmachines
  const dog = topic === "can-dogs-eat";
  const asked = new Set(page.faq.map((f) => f.q));
  const foodFaq = dog || topic === "can-cats-eat"
    ? FOODS.map((f) => ({ q: fill(dog ? ui.canDog : ui.canCat, { x: f[lang].name }), a: `${ui.verdictLong[f.v[dog ? 0 : 1]]}. ${(!dog && f[lang].cat) || f[lang].note}` })).filter((f) => !asked.has(f.q))
    : [];
  const jsonLd = JSON.stringify(feedingJsonLd(lang, topic, foodFaq)).replace(/</g, "\\u003c");

  return (
    <div className={lang === "th" ? `${s.root} ${s.thai} ${thaiFont.className}` : s.root} lang={lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <SiteHeader />
      <main>
        {topic ? (
          <>
            <header className={s.top}>
              <Image src={TOPIC_IMAGES[topic].src} alt={page.alt} fill priority decoding="sync" sizes="100vw" style={{ objectPosition: TOPIC_IMAGES[topic].position }} />
              <div className={`${s.wrap} ${s.topIn}`}>
                <nav className={s.crumbs} aria-label={ui.breadcrumb}><ol><li><Link href="/">Saved Souls</Link></li><li><Link href={feedingPath()}>{hub.nav}</Link></li><li aria-current="page">{page.nav}</li></ol></nav>
                <h1>{page.title}</h1>
                <p>{page.lead}</p>
              </div>
            </header>
            <article className={s.wrap}>
              <div className={s.answer}><h2>{page.answerTitle}</h2><p>{page.answer}</p></div>
              <Tool topic={topic} lang={lang} ui={ui} />
              <div className={s.read}>{page.sections.map((section) => <Block key={section.id} section={section} />)}</div>
            </article>
          </>
        ) : (
          <>
            <FeedingExperience ui={ui} title={page.title} lead={page.lead} marketAlt={feedingPage(lang, "can-dogs-eat").alt} />
            <Guides lang={lang} ui={ui} />
            <div className={s.wrap}><div className={s.answer} style={{ paddingTop: 0 }}><h2>{page.answerTitle}</h2><p>{page.answer}</p></div></div>
          </>
        )}

        <section className={s.block}>
          <div className={s.wrap}>
            <h2>{ui.faq}</h2>
            <div className={`${s.faq} ${s.read}`} style={{ marginTop: 28 }}>
              {page.faq.map(({ q, a }) => <details key={q}><summary><h3>{q}</h3></summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>

        <Help ui={ui} />
        {topic && <Guides lang={lang} ui={ui} skip={topic} />}

        <section className={s.block} style={topic ? { paddingTop: 0 } : undefined}>
          <div className={`${s.wrap} ${s.foot}`}>
            <div className={s.links}>
              <h2>{ui.sources}</h2>
              <ul>{SOURCES[topic ?? "hub"].map((src) => <li key={src.url}><a href={src.url} target="_blank" rel="noopener noreferrer">{src.name}</a></li>)}</ul>
            </div>
            <div className={s.links}>
              <h2>{ui.related}</h2>
              <ul>{ui.relatedLinks.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
              <p className={`${s.small} ${s.note}`}>{ui.check} {ui.updated}. {ui.photos}.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
