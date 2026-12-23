import FeedingPage from "@/app/components/feeding/FeedingPage";
import { feedingMetadata } from "@/lib/feeding";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = async ({ params }: Props) => feedingMetadata((await params).locale);

export default function Page({ params }: Props) {
  return <FeedingPage params={params} />;
}
