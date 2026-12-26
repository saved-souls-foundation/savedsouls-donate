import AdoptLandingPage, { adoptLandingMetadata } from "@/app/components/AdoptLandingPage";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 604800;

export const generateMetadata = (props: Props) => adoptLandingMetadata("puppies", props);

export default function Page({ params }: Props) {
  return <AdoptLandingPage slug="puppies" params={params} />;
}
