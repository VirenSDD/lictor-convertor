import Converter from "./converter";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <Converter languageCode={lang} />;
}
