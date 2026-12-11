import type { Metadata, Viewport } from "next";
import { Playfair_Display, Source_Sans_3 } from "next/font/google";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import "./globals.css";

const heading = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const body = Source_Sans_3({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = `${s.church_name} (${s.short_name})`;
  const description =
    s.tagline ??
    "Jesus Ministries of Help International (House of Help), Akure, Nigeria. Come Expecting. Leave Rejoicing!";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${s.short_name}` },
    description,
    applicationName: s.short_name,
    keywords: [
      "Jesus Ministries of Help International",
      "House of Help",
      "church in Akure",
      "Ijapo Akure church",
      "Ondo State church",
      "Christian ministry Nigeria",
      "sermons",
      "prayer request",
    ],
    openGraph: {
      type: "website",
      siteName: s.church_name,
      title,
      description,
      locale: "en_NG",
      url: "/",
    },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: "/" },
  };
}

export const viewport: Viewport = {
  themeColor: "#2e0a12",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${heading.variable} ${body.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
