import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Languages } from "../../i18n/Languages";
import SWRegister from "../sw-register";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

type LanguageRoute = { params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Languages.all.map((language) => ({ lang: language.code }));
}

export async function generateMetadata({ params }: LanguageRoute): Promise<Metadata> {
  const language = Languages.withCode((await params).lang);
  return {
    title: language.pageTitle,
    description: language.pageDescription,
    icons: { apple: "/apple-touch-icon.png" },
    appleWebApp: { capable: true, title: "Lictor", statusBarStyle: "black-translucent" },
    alternates: {
      languages: Object.fromEntries(
        Languages.all.map((available) => [available.code, `/${available.code}`]),
      ),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0910",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode }> & LanguageRoute) {
  const language = Languages.withCode((await params).lang);
  return (
    <html lang={language.code}>
      <head>
        <link rel="preload" href="/lictor-256.webp" as="image" type="image/webp" />
      </head>
      <body className={geistSans.variable}>
        {children}
        <SWRegister />
      </body>
    </html>
  );
}
