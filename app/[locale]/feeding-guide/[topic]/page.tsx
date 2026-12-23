import FeedingPage from "@/app/components/feeding/FeedingPage";
import type { Topic } from "@/data/feeding/types";
import { TOPICS, feedingMetadata } from "@/lib/feeding";

type Props = { params: Promise<{ locale: string; topic: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => TOPICS.map((topic) => ({ topic }));

export async function generateMetadata({ params }: Props) {
  const { locale, topic } = await params;
  return feedingMetadata(locale, topic as Topic);
}

export default async function Page({ params }: Props) {
  const { topic } = await params;
  return <FeedingPage params={params} topic={topic as Topic} />;
}
