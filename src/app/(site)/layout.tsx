import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { defaultLocale, getDictionary } from "@/i18n";

const dict = getDictionary(defaultLocale);

/** The site's public address for social previews: NEXT_PUBLIC_SITE_URL, else the Vercel production domain, else local dev. */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: dict.meta.title,
  description: dict.meta.description,
  openGraph: { title: dict.meta.title, description: dict.meta.description, locale: "ru_RU", type: "website", images: ["/images/lakki-poster.png"] },
};

export const viewport: Viewport = { themeColor: "#fac3df" };

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-blush bg-paws bg-repeat font-sans text-ink">{children}</div>;
}
