/**
 * Dierennieuws uit de hele wereld: nieuwsband op de homepage, blog en eigen pagina's (/news/<id>).
 * Hier staan alleen de gegevens die in de browser nodig zijn. De teksten staan in data/news/<id>.json
 * en worden alleen op de server gelezen (lib/news.ts). Nieuwste bericht bovenaan.
 * Talen zonder eigen tekst vallen terug op Engels.
 */
export const NEWS_LANGS = ["nl", "en", "de", "fr", "es", "th"] as const;
export type NewsLang = (typeof NEWS_LANGS)[number];
type Text = Record<NewsLang, string>;

export type DonateTopic = "food" | "care" | "home";
export type NewsLinkId = "adopt" | "airbridge" | "passport" | "microchip" | "sterilization" | "streetdogs" | "survivors" | "fireworks" | "dangers" | "land";

export type WorldNewsItem = {
  id: string; // ook het webadres: /news/<id>. Na publicatie niet meer wijzigen
  date: string; // YYYY-MM-DD, datum van het nieuws
  published: string; // YYYY-MM-DD, dag waarop onze pagina online komt
  flag: string;
  image: string; // sfeerfoto, geen foto van de gebeurtenis zelf
  region: Text;
  title: Text;
  sources: { name: string; url: string }[];
  links: NewsLinkId[];
  /** Knop onder het artikel: adopteren, of een donatieblok. */
  cta: "adopt" | DonateTopic;
};

export const WORLD_NEWS: WorldNewsItem[] = [
  {
    id: "adopt-dog-from-thailand-europe-rules",
    date: "2026-12-21",
    published: "2026-12-21",
    flag: "🇹🇭",
    image: "/news/thailand-adoption.webp",
    region: { en: "Thailand", nl: "Thailand", de: "Thailand", fr: "Thaïlande", es: "Tailandia", th: "ประเทศไทย" },
    title: {
      en: "Adopting a dog from Thailand: the EU rules in 2026",
      nl: "Hond uit Thailand adopteren: dit zijn de EU-regels in 2026",
      de: "Hund aus Thailand adoptieren: die EU-Regeln 2026",
      fr: "Adopter un chien de Thaïlande : les règles de l'UE en 2026",
      es: "Adoptar un perro de Tailandia: normas de la UE en 2026",
      th: "รับเลี้ยงสุนัขจากไทยไปยุโรป: กฎสหภาพยุโรปปี 2026",
    },
    sources: [
      { name: "NVWA", url: "https://www.nvwa.nl/onderwerpen/dier/op-reis-met-mijn-huisdier/dier-mee-uit-land-buiten-eu/hond-of-kat" },
      { name: "NVWA", url: "https://www.nvwa.nl/onderwerpen/dier/honden-en-katten/honden-en-katten-invoeren" },
      { name: "BAVG", url: "https://www.bavg.gv.at/en/import/living-animals/travel" },
    ],
    links: ["adopt", "airbridge", "passport"],
    cta: "adopt",
  },
  {
    id: "fireworks-ban-netherlands-dogs-cats",
    date: "2026-12-21",
    published: "2026-12-21",
    flag: "🇳🇱",
    image: "/news/fireworks-pets.webp",
    region: { en: "Netherlands", nl: "Nederland", de: "Niederlande", fr: "Pays-Bas", es: "Países Bajos", th: "เนเธอร์แลนด์" },
    title: {
      en: "Fireworks ban in the Netherlands: what it means for dogs and cats",
      nl: "Vuurwerkverbod oud en nieuw: zo help je je hond of kat",
      de: "Feuerwerksverbot in den Niederlanden: Tipps für Hund und Katze",
      fr: "Feux d'artifice interdits aux Pays-Bas : protéger chien et chat",
      es: "Prohibidos los fuegos artificiales en Países Bajos: ayuda a tu perro o gato",
      th: "เนเธอร์แลนด์ห้ามจุดพลุปีใหม่: วิธีดูแลสุนัขและแมวที่กลัวเสียง",
    },
    sources: [
      { name: "Ondernemersplein", url: "https://ondernemersplein.overheid.nl/wetswijzigingen/verkoop-consumentenvuurwerk-stopt-door-vuurwerkverbod/" },
      { name: "Politieacademie", url: "https://politieacademie.nl/over-ons/nieuws/de-boodschap-is-simpel-vuurwerk-afsteken-is-verboden" },
      { name: "Vlaanderen.be", url: "https://www.vlaanderen.be/huisdierinfo/verzorging-van-huisdieren/dieren-en-vuurwerk" },
    ],
    links: ["fireworks", "microchip"],
    cta: "home",
  },
  {
    id: "bangkok-pet-law-2027",
    date: "2026-12-21",
    published: "2026-12-21",
    flag: "🇹🇭",
    image: "/news/street-dog.webp",
    region: { en: "Thailand", nl: "Thailand", de: "Thailand", fr: "Thaïlande", es: "Tailandia", th: "ประเทศไทย" },
    title: {
      en: "Bangkok pet law 2027: microchip and registration required",
      nl: "Huisdierenwet Bangkok 2027: chip en registratie verplicht",
      de: "Haustiergesetz Bangkok 2027: Chip und Registrierung Pflicht",
      fr: "Loi sur les animaux à Bangkok en 2027 : puce obligatoire",
      es: "Ley de mascotas de Bangkok 2027: microchip obligatorio",
      th: "กฎหมายสัตว์เลี้ยงกรุงเทพฯ 2570: ต้องฝังไมโครชิปและจดทะเบียน",
    },
    sources: [
      { name: "The Thaiger", url: "https://thethaiger.com/news/national/bangkok-pushes-back-pet-microchipping-law-to-2027" },
      { name: "Visit Thailand", url: "https://www.visit-thailand.org/live-and-work/vets-and-pet-care-thailand" },
      { name: "Kathy & Co", url: "https://kathyandcothailand.com/guides/pet-law/" },
    ],
    links: ["streetdogs", "sterilization", "microchip"],
    cta: "home",
  },
  {
    id: "brazil-jaguar-refuge",
    date: "2026-12-19",
    published: "2026-12-21",
    flag: "🇧🇷",
    image: "/news/jaguar.webp",
    region: { en: "Brazil", nl: "Brazilië", de: "Brasilien", fr: "Brésil", es: "Brasil", th: "บราซิล" },
    title: {
      en: "Brazil creates a new refuge for jaguars",
      nl: "Brazilië maakt nieuw beschermd gebied voor jaguars",
      de: "Brasilien schafft neues Schutzgebiet für Jaguare",
      fr: "Le Brésil crée un nouveau refuge pour les jaguars",
      es: "Brasil crea un nuevo refugio para jaguares",
      th: "บราซิลตั้งเขตอนุรักษ์แห่งใหม่เพื่อเสือจากัวร์",
    },
    sources: [
      { name: "Good Good Good", url: "https://www.goodgoodgood.co/articles/good-news-this-week-december-19-2026" },
    ],
    links: ["land"],
    cta: "home",
  },
  {
    id: "us-dog-import-rules",
    date: "2026-12-18",
    published: "2026-12-21",
    flag: "🇺🇸",
    image: "/news/vet-dog.webp",
    region: { en: "United States", nl: "Verenigde Staten", de: "USA", fr: "États-Unis", es: "Estados Unidos", th: "สหรัฐอเมริกา" },
    title: {
      en: "Bringing a dog to the US: stricter import rules on the way",
      nl: "Hond meenemen naar Amerika: strengere regels op komst",
      de: "Hund in die USA mitnehmen: strengere Regeln geplant",
      fr: "Emmener un chien aux États-Unis : des règles plus strictes",
      es: "Llevar un perro a Estados Unidos: normas más estrictas",
      th: "พาสุนัขไปอเมริกา: กฎนำเข้ากำลังจะเข้มงวดขึ้น",
    },
    sources: [
      { name: "dvm360", url: "https://dvm360.com/view/congress-passes-2026-farm-bill-what-it-means-for-veterinary-medicine" },
    ],
    links: ["adopt", "airbridge"],
    cta: "adopt",
  },
  {
    id: "south-korea-dog-meat-ban-2027",
    date: "2026-12-14",
    published: "2026-12-21",
    flag: "🇰🇷",
    image: "/news/three-dogs.webp",
    region: { en: "South Korea", nl: "Zuid-Korea", de: "Südkorea", fr: "Corée du Sud", es: "Corea del Sur", th: "เกาหลีใต้" },
    title: {
      en: "Dog meat ban in South Korea starts on 7 February 2027",
      nl: "Verbod op hondenvlees in Zuid-Korea gaat in op 7 februari 2027",
      de: "Hundefleischverbot in Südkorea gilt ab 7. Februar 2027",
      fr: "Viande de chien interdite en Corée du Sud dès le 7 février 2027",
      es: "Corea del Sur prohíbe la carne de perro desde el 7 de febrero de 2027",
      th: "เกาหลีใต้ห้ามค้าเนื้อสุนัข เริ่ม 7 กุมภาพันธ์ 2027",
    },
    sources: [
      { name: "bdnews24", url: "https://bdnews24.com/world/asia-pacific/b6ym6e5e1e" },
      { name: "Lady Freethinker", url: "https://ladyfreethinker.org/with-historic-ban-just-four-months-away-87-of-south-koreas-dog-meat-farms-close-building-momentum-across-asia/" },
    ],
    links: ["survivors", "streetdogs"],
    cta: "home",
  },
  {
    id: "india-elephant-well",
    date: "2026-12-13",
    published: "2026-12-21",
    flag: "🇮🇳",
    image: "/news/india-elephant.webp",
    region: { en: "India", nl: "India", de: "Indien", fr: "Inde", es: "India", th: "อินเดีย" },
    title: {
      en: "Villagers help free an elephant from a deep well",
      nl: "Dorpelingen helpen olifant uit diepe waterput",
      de: "Dorfbewohner helfen Elefant aus tiefem Brunnen",
      fr: "Des villageois aident une éléphante à sortir d'un puits",
      es: "Vecinos ayudan a una elefanta a salir de un pozo",
      th: "ชาวบ้านช่วยช้างป่าขึ้นจากบ่อน้ำลึก",
    },
    sources: [
      { name: "Daily BB News", url: "https://ent.dailybbnews.com/daubera-elephant-irrigation-well-rescue-december-2026/" },
    ],
    links: ["dangers"],
    cta: "food",
  },
  {
    id: "thailand-elephant-calf",
    date: "2026-12-08",
    published: "2026-12-21",
    flag: "🇹🇭",
    image: "/news/elephant-calf.webp",
    region: { en: "Thailand", nl: "Thailand", de: "Thailand", fr: "Thaïlande", es: "Tailandia", th: "ประเทศไทย" },
    title: {
      en: "Trapped elephant calf in Thailand reunited with her mother",
      nl: "Vastzittend olifantje in Thailand herenigd met haar moeder",
      de: "Elefantenkalb in Thailand gerettet und zurück bei der Mutter",
      fr: "Thaïlande : un éléphanteau coincé retrouve sa mère",
      es: "Tailandia: una cría de elefante atrapada vuelve con su madre",
      th: "ลูกช้างติดซอกหินที่บึงกาฬได้กลับไปหาแม่",
    },
    sources: [
      { name: "Pattaya Mail", url: "https://www.pattayamail.com/thailandnews/rangers-follow-elephant-herds-distress-signals-to-trapped-calf-in-bueng-kan-574385" },
    ],
    links: ["streetdogs"],
    cta: "food",
  },
  {
    id: "pattaya-dogs-charge",
    date: "2026-12-08",
    published: "2026-12-21",
    flag: "🇹🇭",
    image: "/news/street-dog-motorbike.webp",
    region: { en: "Thailand", nl: "Thailand", de: "Thailand", fr: "Thaïlande", es: "Tailandia", th: "ประเทศไทย" },
    title: {
      en: "Street dogs dumped in Pattaya: police charge driver",
      nl: "Straathonden gedumpt in Pattaya: politie klaagt chauffeur aan",
      de: "Straßenhunde in Pattaya ausgesetzt: Polizei beschuldigt Fahrer",
      fr: "Chiens des rues abandonnés à Pattaya : un chauffeur poursuivi",
      es: "Perros callejeros abandonados en Pattaya: acusan a un conductor",
      th: "ทิ้งสุนัขจรจัดที่พัทยา: ตำรวจแจ้งข้อหาคนขับรถ",
    },
    sources: [
      { name: "The Thaiger", url: "https://thethaiger.com/news/pattaya/driver-charged-pattaya-stray-dogs-dumped-condo-site" },
    ],
    links: ["streetdogs", "sterilization"],
    cta: "home",
  },
  {
    id: "brisbane-koalas",
    date: "2026-12-07",
    published: "2026-12-21",
    flag: "🇦🇺",
    image: "/news/koala.webp",
    region: { en: "Australia", nl: "Australië", de: "Australien", fr: "Australie", es: "Australia", th: "ออสเตรเลีย" },
    title: {
      en: "Koalas are back in a Brisbane reserve after 20 years",
      nl: "Koala's na 20 jaar terug in natuurgebied Brisbane",
      de: "Koalas nach 20 Jahren zurück in Schutzgebiet in Brisbane",
      fr: "Les koalas de retour dans une réserve de Brisbane après 20 ans",
      es: "Los koalas vuelven a una reserva de Brisbane tras 20 años",
      th: "โคอาลากลับสู่เขตอนุรักษ์ในบริสเบนในรอบ 20 ปี",
    },
    sources: [
      { name: "ABC News", url: "https://www.abc.net.au/news/2026-12-07/koala-resurgence-in-brisbane-bushland/107461098" },
    ],
    links: ["adopt"],
    cta: "care",
  },
  {
    id: "eu-dog-cat-law",
    date: "2026-08-10",
    published: "2026-12-21",
    flag: "🇪🇺",
    image: "/news/dog-and-cat.webp",
    region: { en: "Europe", nl: "Europa", de: "Europa", fr: "Europe", es: "Europa", th: "ยุโรป" },
    title: {
      en: "New EU law for dogs and cats: microchip and registration",
      nl: "Nieuwe EU-wet voor honden en katten: chip en registratie verplicht",
      de: "Neues EU-Gesetz für Hunde und Katzen: Chip und Registrierung",
      fr: "Nouvelle loi européenne pour chiens et chats : puce obligatoire",
      es: "Nueva ley de la UE para perros y gatos: microchip obligatorio",
      th: "กฎหมายใหม่ของสหภาพยุโรปสำหรับสุนัขและแมว: ต้องมีไมโครชิป",
    },
    sources: [
      { name: "EUR-Lex", url: "https://eur-lex.europa.eu/eli/reg/2026/1818" },
    ],
    links: ["microchip", "adopt", "airbridge"],
    cta: "adopt",
  },
];

const UI = {
  en: {
    band: "Animal news", pause: "Pause news", play: "Play news", all: "All news",
    heading: "Animal news & stories", intro: "News about animals from around the world, and updates from our own sanctuary in Khon Kaen.",
    tabAll: "Everything", tabWorld: "World news", tabFacebook: "From our Facebook", tabStories: "Our stories",
    worldTitle: "Animal news from around the world", facebookTitle: "Latest from our Facebook", storiesTitle: "Our stories",
    source: "Source", newTab: "opens in a new tab", follow: "Follow us on Facebook", more: "Show more", filter: "Filter news",
    photoNote: "Photos are illustrations, not pictures of the events themselves.",
  },
  nl: {
    band: "Dierennieuws", pause: "Nieuws pauzeren", play: "Nieuws afspelen", all: "Al het nieuws",
    heading: "Dierennieuws & verhalen", intro: "Nieuws over dieren uit de hele wereld, en updates uit onze eigen opvang in Khon Kaen.",
    tabAll: "Alles", tabWorld: "Wereldnieuws", tabFacebook: "Van onze Facebook", tabStories: "Onze verhalen",
    worldTitle: "Dierennieuws uit de hele wereld", facebookTitle: "Het laatste van onze Facebook", storiesTitle: "Onze verhalen",
    source: "Bron", newTab: "opent in een nieuw tabblad", follow: "Volg ons op Facebook", more: "Meer laten zien", filter: "Nieuws filteren",
    photoNote: "De foto's zijn sfeerbeelden, niet van de gebeurtenissen zelf.",
  },
  de: {
    band: "Tiernews", pause: "Nachrichten anhalten", play: "Nachrichten abspielen", all: "Alle Nachrichten",
    heading: "Tiernews & Geschichten", intro: "Nachrichten über Tiere aus aller Welt und Neues aus unserer eigenen Auffangstation in Khon Kaen.",
    tabAll: "Alles", tabWorld: "Weltnachrichten", tabFacebook: "Von unserem Facebook", tabStories: "Unsere Geschichten",
    worldTitle: "Tiernews aus aller Welt", facebookTitle: "Neues von unserem Facebook", storiesTitle: "Unsere Geschichten",
    source: "Quelle", newTab: "öffnet in einem neuen Tab", follow: "Folgen Sie uns auf Facebook", more: "Mehr anzeigen", filter: "Nachrichten filtern",
    photoNote: "Die Fotos sind Symbolbilder und zeigen nicht die Ereignisse selbst.",
  },
  fr: {
    band: "Infos animaux", pause: "Mettre les infos en pause", play: "Lire les infos", all: "Toutes les infos",
    heading: "Actualités et histoires d'animaux", intro: "Des nouvelles des animaux du monde entier et de notre propre refuge à Khon Kaen.",
    tabAll: "Tout", tabWorld: "Infos du monde", tabFacebook: "Notre Facebook", tabStories: "Nos histoires",
    worldTitle: "Actualités animales du monde entier", facebookTitle: "Les dernières nouvelles de notre Facebook", storiesTitle: "Nos histoires",
    source: "Source", newTab: "s'ouvre dans un nouvel onglet", follow: "Suivez-nous sur Facebook", more: "Afficher plus", filter: "Filtrer les infos",
    photoNote: "Les photos sont des illustrations et ne montrent pas les événements eux-mêmes.",
  },
  es: {
    band: "Noticias de animales", pause: "Pausar noticias", play: "Reproducir noticias", all: "Todas las noticias",
    heading: "Noticias e historias de animales", intro: "Noticias de animales de todo el mundo y novedades de nuestro propio refugio en Khon Kaen.",
    tabAll: "Todo", tabWorld: "Noticias del mundo", tabFacebook: "De nuestro Facebook", tabStories: "Nuestras historias",
    worldTitle: "Noticias de animales de todo el mundo", facebookTitle: "Lo último de nuestro Facebook", storiesTitle: "Nuestras historias",
    source: "Fuente", newTab: "se abre en una pestaña nueva", follow: "Síguenos en Facebook", more: "Ver más", filter: "Filtrar noticias",
    photoNote: "Las fotos son ilustraciones y no muestran los hechos.",
  },
  th: {
    band: "ข่าวสัตว์", pause: "หยุดข่าว", play: "เล่นข่าว", all: "ข่าวทั้งหมด",
    heading: "ข่าวสัตว์และเรื่องราว", intro: "ข่าวสัตว์จากทั่วโลก และเรื่องราวล่าสุดจากบ้านพักพิงของเราในขอนแก่น",
    tabAll: "ทั้งหมด", tabWorld: "ข่าวทั่วโลก", tabFacebook: "จาก Facebook ของเรา", tabStories: "เรื่องราวของเรา",
    worldTitle: "ข่าวสัตว์จากทั่วโลก", facebookTitle: "ล่าสุดจาก Facebook ของเรา", storiesTitle: "เรื่องราวของเรา",
    source: "ที่มา", newTab: "เปิดในแท็บใหม่", follow: "ติดตามเราบน Facebook", more: "ดูเพิ่มเติม", filter: "กรองข่าว",
    photoNote: "ภาพประกอบ ไม่ใช่ภาพจากเหตุการณ์จริง",
  },
};

export const newsLang = (locale: string): NewsLang => {
  const lang = locale === "de-CH" ? "de" : locale;
  return (NEWS_LANGS as readonly string[]).includes(lang) ? (lang as NewsLang) : "en";
};
export const newsUi = (locale: string) => UI[newsLang(locale)];

/** Donatieblokken tussen het nieuws; de bedragen komen uit de FAQ (voerkosten per dag). */
const DONATE_CARDS = {
  nl: {
    button: "Doneer nu",
    food: { title: "Help mee aan een volle voerbak", text: "Het voer voor onze honden en katten kost ongeveer 5.000 baht (€ 145) per dag." },
    care: { title: "Zorg voor honden die niet kunnen lopen", text: "Met jouw gift helpen we verlamde honden met therapie, luiers en een rolstoel." },
    home: { title: "Geef een straathond een veilige plek", text: "Elke gift, groot of klein, gaat naar opvang, voer en medische zorg." },
  },
  en: {
    button: "Donate now",
    food: { title: "Help us fill the food bowls", text: "Food for our dogs and cats costs about 5,000 baht (€145) a day." },
    care: { title: "Care for dogs that cannot walk", text: "Your gift helps paralysed dogs with therapy, nappies and a wheelchair." },
    home: { title: "Give a street dog a safe place", text: "Every gift, large or small, goes to shelter, food and medical care." },
  },
  de: {
    button: "Jetzt spenden",
    food: { title: "Helfen Sie, die Näpfe zu füllen", text: "Das Futter für unsere Hunde und Katzen kostet etwa 5.000 Baht (145 €) pro Tag." },
    care: { title: "Hilfe für Hunde, die nicht laufen können", text: "Ihre Spende hilft gelähmten Hunden mit Therapie, Windeln und einem Rollstuhl." },
    home: { title: "Geben Sie einem Straßenhund einen sicheren Platz", text: "Jede Spende, ob groß oder klein, geht an Unterkunft, Futter und medizinische Versorgung." },
  },
  fr: {
    button: "Faire un don",
    food: { title: "Aidez-nous à remplir les gamelles", text: "La nourriture de nos chiens et chats coûte environ 5 000 bahts (145 €) par jour." },
    care: { title: "Des soins pour les chiens qui ne marchent plus", text: "Votre don aide les chiens paralysés : thérapie, couches et fauteuil roulant." },
    home: { title: "Offrez un lieu sûr à un chien des rues", text: "Chaque don, petit ou grand, sert au refuge, à la nourriture et aux soins." },
  },
  es: {
    button: "Donar ahora",
    food: { title: "Ayúdanos a llenar los comederos", text: "La comida de nuestros perros y gatos cuesta unos 5.000 bahts (145 €) al día." },
    care: { title: "Cuidados para perros que no pueden caminar", text: "Tu donativo ayuda a perros paralizados con terapia, pañales y silla de ruedas." },
    home: { title: "Dale un lugar seguro a un perro callejero", text: "Cada donativo, grande o pequeño, va al refugio, la comida y la atención veterinaria." },
  },
  th: {
    button: "บริจาคเลย",
    food: { title: "ช่วยเติมอาหารให้เต็มชาม", text: "ค่าอาหารสุนัขและแมวของเราประมาณ 5,000 บาทต่อวัน" },
    care: { title: "ดูแลสุนัขที่เดินไม่ได้", text: "เงินบริจาคของคุณช่วยค่ากายภาพบำบัด ผ้าอ้อม และรถเข็นสำหรับสุนัขอัมพาต" },
    home: { title: "ให้สุนัขจรมีที่ปลอดภัย", text: "ทุกการบริจาค ไม่ว่ามากหรือน้อย นำไปใช้เป็นค่าที่พัก อาหาร และการรักษา" },
  },
};
export const DONATE_IMAGES: Record<DonateTopic, string> = { food: "/shelter-food.webp", care: "/woman-dog-wheelchair-mobile.webp", home: "/hero-hug.webp" };
export const donateCard = (locale: string, topic: DonateTopic) => {
  const texts = DONATE_CARDS[newsLang(locale)];
  return { ...texts[topic], button: texts.button, image: DONATE_IMAGES[topic] };
};
