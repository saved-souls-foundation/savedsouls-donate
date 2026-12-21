import ThemePage, { themeMetadata } from "@/app/components/ThemePage";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = (props: Props) => themeMetadata("medical-fund", props);

export default function Page({ params }: Props) {
  return <ThemePage slug="medical-fund" params={params} />;
}
