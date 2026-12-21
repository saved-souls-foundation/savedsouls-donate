import type { AnimalRecord } from "@/lib/animals-api";
import { isUnderOneYear } from "@/lib/animals-cached";

export const ADOPT_LANDING_LOCALES = ["nl", "en", "de"] as const;
export const ADOPT_LANDING_SLUGS = ["puppies", "dogs", "cats"] as const;
export type AdoptLandingLocale = (typeof ADOPT_LANDING_LOCALES)[number];
export type AdoptLandingSlug = (typeof ADOPT_LANDING_SLUGS)[number];

export const landingLocale = (locale: string): AdoptLandingLocale =>
  locale === "de-CH" ? "de" : (ADOPT_LANDING_LOCALES as readonly string[]).includes(locale) ? (locale as AdoptLandingLocale) : "en";

/** Jongste dieren eerst: wie op "puppy" of "kitten" zoekt, ziet die bovenaan. */
export function landingAnimals(slug: AdoptLandingSlug, { dogs, cats }: { dogs: AnimalRecord[]; cats: AnimalRecord[] }) {
  if (slug === "puppies") {
    return { main: dogs.filter(isUnderOneYear), extra: dogs.filter((d) => d.age === "1 year") };
  }
  const list = slug === "dogs" ? dogs : cats;
  return { main: [...list].sort((a, b) => Number(isUnderOneYear(b)) - Number(isUnderOneYear(a))), extra: [] };
}

type Landing = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  intro: string[];
  listTitle: string;
  extraTitle?: string;
  empty: string;
  faq: { q: string; a: string }[];
  guides: { href: string; label: string }[];
};

type Ui = {
  /** [mannetje, vrouwtje] */
  gender: Record<"dog" | "cat", [string, string]>;
  inquiry: string;
  process: string;
  faqTitle: string;
  guidesTitle: string;
  helpTitle: string;
  helpText: string;
  sponsor: string;
  donate: string;
  others: Record<AdoptLandingSlug, string>;
  years: (age: string) => string;
};

const translateAge = (month: string, year: string, years: string, unknown: string) => (age: string) => {
  const n = age.match(/\d+/)?.[0];
  if (!n) return unknown;
  const about = age.startsWith("~") ? "± " : "";
  return `${about}${n} ${age.includes("month") ? month : n === "1" ? year : years}`;
};

export const LANDING_UI: Record<AdoptLandingLocale, Ui> = {
  nl: {
    gender: { dog: ["Reu", "Teef"], cat: ["Kater", "Poes"] },
    inquiry: "Stel een vraag of vraag adoptie aan",
    process: "Zo werkt adoptie",
    faqTitle: "Veelgestelde vragen",
    guidesTitle: "Handig om te lezen",
    helpTitle: "Kun je geen dier in huis nemen?",
    helpText: "Dan kun je toch iets betekenen. Met een maandelijkse sponsoring of een gift help je mee met voer en medische zorg voor de dieren die nog wachten.",
    sponsor: "Sponsor een dier",
    donate: "Geef een gift",
    others: { puppies: "Puppy's", dogs: "Honden", cats: "Katten en kittens" },
    years: translateAge("maanden", "jaar", "jaar", "Leeftijd onbekend"),
  },
  en: {
    gender: { dog: ["Male", "Female"], cat: ["Male", "Female"] },
    inquiry: "Ask a question or apply to adopt",
    process: "How adoption works",
    faqTitle: "Frequently asked questions",
    guidesTitle: "Good to read first",
    helpTitle: "Can't take an animal home?",
    helpText: "You can still make a difference. A monthly sponsorship or a gift helps pay for food and medical care for the animals that are still waiting.",
    sponsor: "Sponsor an animal",
    donate: "Make a gift",
    others: { puppies: "Puppies", dogs: "Dogs", cats: "Cats and kittens" },
    years: translateAge("months", "year", "years", "Age unknown"),
  },
  de: {
    gender: { dog: ["Rüde", "Hündin"], cat: ["Kater", "Katze"] },
    inquiry: "Frage stellen oder Adoption anfragen",
    process: "So läuft die Adoption",
    faqTitle: "Häufige Fragen",
    guidesTitle: "Gut zu wissen",
    helpTitle: "Du kannst kein Tier aufnehmen?",
    helpText: "Du kannst trotzdem helfen. Mit einer monatlichen Patenschaft oder einer Spende trägst du zu Futter und medizinischer Versorgung der Tiere bei, die noch warten.",
    sponsor: "Pate werden",
    donate: "Spenden",
    others: { puppies: "Welpen", dogs: "Hunde", cats: "Katzen und Kätzchen" },
    years: translateAge("Monate", "Jahr", "Jahre", "Alter unbekannt"),
  },
};

// Bedragen en voorbereidingstijden komen van /luchtbrug en /adoptieproces: daar aanpassen, dan ook hier.
const SHARED_FAQ: Record<AdoptLandingLocale, { cost: Landing["faq"][number]; time: Landing["faq"][number]; visit: Landing["faq"][number] }> = {
  nl: {
    cost: { q: "Wat kost adoptie uit Thailand?", a: "Adoptie binnen Thailand is gratis, op eventuele reiskosten na. Voor adoptie naar Europa kun je rekenen op ongeveer € 600 tot € 1.200 voor vlucht, begeleiding, vaccinaties, chip en papieren. Het precieze bedrag hoor je vooraf." },
    time: { q: "Hoe lang duurt het voordat een dier naar Nederland of België kan?", a: "De voorbereiding voor Europa duurt ongeveer 4 maanden. Er zijn een chip, een rabiësvaccinatie, een bloedtest en een wachttijd nodig." },
    visit: { q: "Kan ik de dieren eerst ontmoeten?", a: "Ja. Je bent op afspraak welkom in onze opvang in Ban Khok Ngam, Khon Kaen. Woon je ver weg, dan leren we elkaar kennen via een videogesprek." },
  },
  en: {
    cost: { q: "What does adopting from Thailand cost?", a: "Adoption within Thailand is free, apart from possible travel expenses. For adoption to Europe, expect roughly €600 to €1,200 for the flight, escort, vaccinations, microchip and paperwork. You will hear the exact amount beforehand." },
    time: { q: "How long does it take before an animal can travel?", a: "Preparation takes about 4 months for Europe, 1.5 months for the USA and 1 month for Canada. It covers vaccinations, health checks and travel documents." },
    visit: { q: "Can I meet the animals first?", a: "Yes. You are welcome at our shelter in Ban Khok Ngam, Khon Kaen, by appointment. If you live far away, we get to know each other in a video call." },
  },
  de: {
    cost: { q: "Was kostet eine Adoption aus Thailand?", a: "Innerhalb Thailands ist die Adoption kostenlos, abgesehen von möglichen Reisekosten. Für Europa solltest du mit etwa 600 bis 1.200 € für Flug, Begleitung, Impfungen, Chip und Papiere rechnen. Den genauen Betrag erfährst du vorab." },
    time: { q: "Wie lange dauert es, bis ein Tier nach Deutschland reisen kann?", a: "Die Vorbereitung für Europa dauert etwa 4 Monate. Nötig sind Chip, Tollwutimpfung, Bluttest und eine Wartezeit." },
    visit: { q: "Kann ich die Tiere vorher kennenlernen?", a: "Ja. Nach Terminabsprache bist du in unserem Tierheim in Ban Khok Ngam, Khon Kaen, willkommen. Wohnst du weit weg, lernen wir uns per Videoanruf kennen." },
  },
};

export const LANDINGS: Record<AdoptLandingSlug, Record<AdoptLandingLocale, Landing>> = {
  puppies: {
    nl: {
      metaTitle: "Puppy adopteren uit Thailand: puppy's die een thuis zoeken | Saved Souls",
      metaDescription: "Puppy kopen of adopteren? Bekijk de geredde puppy's en jonge honden van Saved Souls Foundation in Thailand, met foto's, eerlijke info over kosten en reistijd.",
      title: "Puppy adopteren",
      intro: [
        "Denk je aan een puppy? In onze opvang in Khon Kaen, Thailand, wachten puppy's en jonge honden op een thuis. Hieronder zie je wie er nu is.",
        "Een puppy vraagt de eerste maanden veel tijd: zindelijk worden, slapen, bijten en leren alleen zijn. Lees je daarom goed in voordat je kiest. Dat is eerlijker voor de hond en voor jezelf.",
      ],
      listTitle: "Puppy's jonger dan 1 jaar",
      extraTitle: "Jonge honden van 1 jaar",
      empty: "Op dit moment staan er geen puppy's op de website. Kijk ook bij onze jonge honden, of stuur ons een bericht.",
      faq: [
        { q: "Puppy kopen of adopteren?", a: "Allebei kan goed gaan, als je weet waar de hond vandaan komt. Bij adoptie geef je een hond een kans die er al is. Koop nooit een puppy zonder de moeder te zien, en wantrouw een verkoper die haast maakt of op een parkeerplaats wil afspreken." },
        { q: "Hoe oud is een puppy als die in Nederland aankomt?", a: "Geen acht weken meer. Een pup moet eerst oud genoeg zijn voor de rabiësvaccinatie, en daarna volgen een bloedtest en een wachttijd. Voor de EU moet een hond uit Thailand minstens 7 maanden oud zijn." },
        SHARED_FAQ.nl.cost,
        SHARED_FAQ.nl.time,
      ],
      guides: [
        { href: "/puppy-schedule", label: "Puppyschema: eten, slapen en zindelijk worden" },
        { href: "/puppy-socialization", label: "Je puppy socialiseren" },
        { href: "/house-training", label: "Hond zindelijk maken" },
        { href: "/pet-and-children", label: "Huisdier en kinderen" },
      ],
    },
    en: {
      metaTitle: "Adopt a puppy from Thailand: rescue puppies looking for a home | Saved Souls",
      metaDescription: "Buy or adopt a puppy? Meet the rescued puppies and young dogs at Saved Souls Foundation in Thailand, with photos and honest info on costs and travel time.",
      title: "Adopt a puppy",
      intro: [
        "Thinking about a puppy? At our shelter in Khon Kaen, Thailand, puppies and young dogs are waiting for a home. Below you can see who is here right now.",
        "A puppy takes a lot of time in the first months: house training, sleep, biting and learning to be alone. Read up before you choose. That is fairer to the dog and to you.",
      ],
      listTitle: "Puppies under 1 year old",
      extraTitle: "Young dogs of 1 year",
      empty: "There are no puppies on the website right now. Have a look at our young dogs, or send us a message.",
      faq: [
        { q: "Should I buy or adopt a puppy?", a: "Both can work out well if you know where the dog comes from. By adopting you give a chance to a dog that is already here. Never buy a puppy without seeing the mother, and be wary of a seller who rushes you or wants to meet in a car park." },
        { q: "How old will a puppy be when it arrives in Europe?", a: "Not eight weeks. A puppy first has to be old enough for its rabies vaccination, followed by a blood test and a waiting period. For the EU a dog from Thailand must be at least 7 months old." },
        SHARED_FAQ.en.cost,
        SHARED_FAQ.en.time,
      ],
      guides: [
        { href: "/puppy-schedule", label: "Puppy schedule: feeding, sleep and toilet training" },
        { href: "/puppy-socialization", label: "Socialising your puppy" },
        { href: "/house-training", label: "House training a dog" },
        { href: "/pet-and-children", label: "Pets and children" },
      ],
    },
    de: {
      metaTitle: "Welpen aus Thailand adoptieren: Welpen suchen ein Zuhause | Saved Souls",
      metaDescription: "Welpen kaufen oder adoptieren? Lerne die geretteten Welpen und jungen Hunde von Saved Souls Foundation in Thailand kennen, mit Fotos und ehrlichen Infos.",
      title: "Welpen adoptieren",
      intro: [
        "Denkst du über einen Welpen nach? In unserem Tierheim in Khon Kaen, Thailand, warten Welpen und junge Hunde auf ein Zuhause. Hier siehst du, wer gerade da ist.",
        "Ein Welpe braucht in den ersten Monaten viel Zeit: stubenrein werden, schlafen, Beißhemmung und Alleinsein lernen. Informiere dich gut, bevor du dich entscheidest. Das ist fairer für den Hund und für dich.",
      ],
      listTitle: "Welpen unter 1 Jahr",
      extraTitle: "Junge Hunde von 1 Jahr",
      empty: "Im Moment sind keine Welpen auf der Website. Schau dir unsere jungen Hunde an oder schreib uns.",
      faq: [
        { q: "Welpen kaufen oder adoptieren?", a: "Beides kann gut gehen, wenn du weißt, woher der Hund kommt. Mit einer Adoption gibst du einem Hund eine Chance, der schon da ist. Kaufe nie einen Welpen, ohne die Mutter zu sehen, und sei vorsichtig, wenn ein Verkäufer drängt oder sich auf einem Parkplatz treffen will." },
        { q: "Wie alt ist ein Welpe bei der Ankunft in Europa?", a: "Nicht mehr acht Wochen. Ein Welpe muss zuerst alt genug für die Tollwutimpfung sein, danach folgen Bluttest und Wartezeit. Für die EU muss ein Hund aus Thailand mindestens 7 Monate alt sein." },
        SHARED_FAQ.de.cost,
        SHARED_FAQ.de.time,
      ],
      guides: [
        { href: "/puppy-schedule", label: "Welpenplan: Futter, Schlaf und Stubenreinheit (Englisch)" },
        { href: "/puppy-socialization", label: "Welpen sozialisieren" },
        { href: "/house-training", label: "Hund stubenrein bekommen" },
        { href: "/pet-and-children", label: "Haustier und Kinder" },
      ],
    },
  },
  dogs: {
    nl: {
      metaTitle: "Hond adopteren uit Thailand: honden die een thuis zoeken | Saved Souls",
      metaDescription: "Hond adopteren? Bekijk alle honden van Saved Souls Foundation in Khon Kaen, Thailand, met foto, leeftijd en verhaal. Ook gehandicapte honden en senioren.",
      title: "Hond adopteren uit Thailand",
      intro: [
        "Dit zijn de honden in onze opvang in Khon Kaen die op een thuis wachten: van speelse jonge honden tot rustige senioren, en ook honden met een handicap. Klik op een hond voor foto's en het verhaal.",
        "Twijfel je welke hond bij je past? Vertel ons hoe je woont en leeft, dan denken we met je mee.",
      ],
      listTitle: "Honden die een thuis zoeken",
      empty: "De lijst met honden kan nu niet worden geladen. Probeer het straks opnieuw.",
      faq: [
        SHARED_FAQ.nl.cost,
        SHARED_FAQ.nl.time,
        { q: "Kan ik een gehandicapte hond adopteren?", a: "Ja. Wij vangen ook verlamde honden en honden met een rolstoel op. Zo'n hond vraagt extra zorg; in onze gids over gehandicapte honden lees je wat er dagelijks bij komt kijken." },
        SHARED_FAQ.nl.visit,
      ],
      guides: [
        { href: "/first-pet-home", label: "Eerste keer een hond in huis" },
        { href: "/dog-not-eating", label: "Nieuwe hond eet niet" },
        { href: "/dog-home-alone", label: "Hond leren alleen zijn" },
        { href: "/disabled-dog-guide", label: "Een gehandicapte hond adopteren" },
      ],
    },
    en: {
      metaTitle: "Adopt a dog from Thailand: rescue dogs looking for a home | Saved Souls",
      metaDescription: "Want to adopt a dog? See all rescue dogs at Saved Souls Foundation in Khon Kaen, Thailand, with photo, age and story. Disabled dogs and seniors too.",
      title: "Adopt a dog from Thailand",
      intro: [
        "These are the dogs at our shelter in Khon Kaen that are waiting for a home: from playful youngsters to calm seniors, and dogs with a disability too. Click on a dog for photos and their story.",
        "Not sure which dog suits you? Tell us how you live and we will help you find a match.",
      ],
      listTitle: "Dogs looking for a home",
      empty: "The list of dogs cannot be loaded right now. Please try again later.",
      faq: [
        SHARED_FAQ.en.cost,
        SHARED_FAQ.en.time,
        { q: "Can I adopt a disabled dog?", a: "Yes. We also care for paralysed dogs and dogs in wheelchairs. They need extra care; our disabled dog guide explains what that means from day to day." },
        SHARED_FAQ.en.visit,
      ],
      guides: [
        { href: "/first-pet-home", label: "Your first time with a dog at home" },
        { href: "/dog-not-eating", label: "New dog not eating" },
        { href: "/dog-home-alone", label: "Teaching a dog to be alone" },
        { href: "/disabled-dog-guide", label: "Adopting a disabled dog" },
      ],
    },
    de: {
      metaTitle: "Hund aus Thailand adoptieren: Hunde suchen ein Zuhause | Saved Souls",
      metaDescription: "Hund adoptieren? Alle Hunde von Saved Souls Foundation in Khon Kaen, Thailand, mit Foto, Alter und Geschichte. Auch Hunde mit Behinderung und Senioren.",
      title: "Hund aus Thailand adoptieren",
      intro: [
        "Das sind die Hunde in unserem Tierheim in Khon Kaen, die auf ein Zuhause warten: von verspielten jungen Hunden bis zu ruhigen Senioren und auch Hunde mit Behinderung. Klicke auf einen Hund für Fotos und seine Geschichte.",
        "Du weißt nicht, welcher Hund zu dir passt? Erzähl uns, wie du lebst, und wir helfen dir bei der Wahl.",
      ],
      listTitle: "Hunde, die ein Zuhause suchen",
      empty: "Die Liste der Hunde kann gerade nicht geladen werden. Bitte versuche es später noch einmal.",
      faq: [
        SHARED_FAQ.de.cost,
        SHARED_FAQ.de.time,
        { q: "Kann ich einen Hund mit Behinderung adoptieren?", a: "Ja. Wir versorgen auch gelähmte Hunde und Hunde im Rollstuhl. Sie brauchen mehr Pflege; in unserem Ratgeber liest du, was das im Alltag bedeutet." },
        SHARED_FAQ.de.visit,
      ],
      guides: [
        { href: "/first-pet-home", label: "Zum ersten Mal ein Hund im Haus" },
        { href: "/dog-not-eating", label: "Neuer Hund frisst nicht" },
        { href: "/dog-home-alone", label: "Hund allein zu Hause" },
        { href: "/disabled-dog-guide", label: "Einen Hund mit Behinderung adoptieren" },
      ],
    },
  },
  cats: {
    nl: {
      metaTitle: "Kitten of kat adopteren uit Thailand | Saved Souls",
      metaDescription: "Kitten of kat adopteren? Bekijk de katten en kittens van Saved Souls Foundation in Khon Kaen, Thailand, met foto, leeftijd en verhaal.",
      title: "Kitten of kat adopteren",
      intro: [
        "In onze opvang in Khon Kaen, Thailand, wonen niet alleen honden. Ook deze katten en kittens zoeken een thuis. De jongste staan bovenaan.",
        "Een kitten is schattig, maar ook druk. Een volwassen kat is vaak rustiger en je weet meteen welk karakter je in huis haalt.",
      ],
      listTitle: "Katten en kittens die een thuis zoeken",
      empty: "De lijst met katten kan nu niet worden geladen. Probeer het straks opnieuw.",
      faq: [
        { q: "Kan een kat samen met een hond in huis?", a: "Vaak wel, als je ze rustig aan elkaar laat wennen. Geef de kat een eigen kamer en hoge plekken, en laat ze elkaar eerst ruiken voordat ze elkaar zien." },
        SHARED_FAQ.nl.cost,
        SHARED_FAQ.nl.time,
        SHARED_FAQ.nl.visit,
      ],
      guides: [
        { href: "/cat-indoor-outdoor", label: "Kat binnen of buiten houden" },
        { href: "/cat-scratching-furniture", label: "Kat krabt aan meubels" },
        { href: "/cat-not-drinking", label: "Kat drinkt weinig" },
        { href: "/dog-and-cat-together", label: "Hond en kat samen" },
      ],
    },
    en: {
      metaTitle: "Adopt a kitten or cat from Thailand | Saved Souls",
      metaDescription: "Want to adopt a kitten or cat? See the cats and kittens at Saved Souls Foundation in Khon Kaen, Thailand, with photo, age and story.",
      title: "Adopt a kitten or cat",
      intro: [
        "Our shelter in Khon Kaen, Thailand, is not only home to dogs. These cats and kittens are looking for a home too. The youngest come first.",
        "A kitten is adorable but also a handful. An adult cat is often calmer, and you know right away what character you are bringing home.",
      ],
      listTitle: "Cats and kittens looking for a home",
      empty: "The list of cats cannot be loaded right now. Please try again later.",
      faq: [
        { q: "Can a cat live with a dog?", a: "Often, yes, if you let them get used to each other slowly. Give the cat a room of its own and high places, and let them smell each other before they meet." },
        SHARED_FAQ.en.cost,
        SHARED_FAQ.en.time,
        SHARED_FAQ.en.visit,
      ],
      guides: [
        { href: "/cat-indoor-outdoor", label: "Indoor or outdoor cat" },
        { href: "/cat-scratching-furniture", label: "Cat scratching furniture" },
        { href: "/cat-not-drinking", label: "Cat not drinking enough" },
        { href: "/dog-and-cat-together", label: "Dog and cat together" },
      ],
    },
    de: {
      metaTitle: "Kätzchen oder Katze aus Thailand adoptieren | Saved Souls",
      metaDescription: "Kätzchen oder Katze adoptieren? Alle Katzen von Saved Souls Foundation in Khon Kaen, Thailand, mit Foto, Alter und Geschichte.",
      title: "Kätzchen oder Katze adoptieren",
      intro: [
        "In unserem Tierheim in Khon Kaen, Thailand, leben nicht nur Hunde. Auch diese Katzen und Kätzchen suchen ein Zuhause. Die jüngsten stehen oben.",
        "Ein Kätzchen ist süß, aber auch wild. Eine erwachsene Katze ist oft ruhiger, und du weißt gleich, welchen Charakter du nach Hause holst.",
      ],
      listTitle: "Katzen und Kätzchen, die ein Zuhause suchen",
      empty: "Die Liste der Katzen kann gerade nicht geladen werden. Bitte versuche es später noch einmal.",
      faq: [
        { q: "Kann eine Katze mit einem Hund zusammenleben?", a: "Oft ja, wenn sie sich langsam aneinander gewöhnen. Gib der Katze ein eigenes Zimmer und hohe Plätze, und lass beide sich erst riechen, bevor sie sich sehen." },
        SHARED_FAQ.de.cost,
        SHARED_FAQ.de.time,
        SHARED_FAQ.de.visit,
      ],
      guides: [
        { href: "/cat-indoor-outdoor", label: "Katze drinnen oder draußen halten" },
        { href: "/cat-scratching-furniture", label: "Katze kratzt an Möbeln (Englisch)" },
        { href: "/cat-not-drinking", label: "Katze trinkt zu wenig (Englisch)" },
        { href: "/dog-and-cat-together", label: "Hund und Katze zusammen" },
      ],
    },
  },
};
