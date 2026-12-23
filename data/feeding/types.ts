export type Section = { id: string; h: string; p?: string[]; list?: [string, string][]; steps?: string[]; table?: { head: string[]; rows: string[][] } };
export type Faq = { q: string; a: string };
export type FeedingPage = {
  metaTitle: string;
  metaDescription: string;
  /** Korte naam voor kaarten en kruimelpad */
  nav: string;
  card: string;
  title: string;
  lead: string;
  alt: string;
  answerTitle: string;
  answer: string;
  sections: Section[];
  faq: Faq[];
};
export type Topic = "dogs" | "cats" | "can-dogs-eat" | "can-cats-eat" | "homemade-food" | "hungry-street-dogs";
export type FeedingContent = { hub: FeedingPage; topics: Record<Topic, FeedingPage> };
