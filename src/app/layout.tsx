import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import SWRegister from "./sw-register";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lictor convertor",
  description: "Converts euros to Lictors, and Lictors to Tyranid armies",
  icons: { apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Lictor", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b0910",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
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
