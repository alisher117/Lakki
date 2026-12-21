import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { defaultLocale, getDictionary } from "@/i18n";
import { siteUrl } from "@/site-url";

const dict = getDictionary(defaultLocale);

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
