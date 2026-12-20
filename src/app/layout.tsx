import "@fontsource-variable/unbounded";
import "@fontsource-variable/montserrat";
import "./globals.css";
import type { ReactNode } from "react";
import { defaultLocale } from "@/i18n";

/** Root layout shared by the site and the Studio. The site's look lives in app/(site)/layout.tsx. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={defaultLocale}>
      <body className="m-0 antialiased">{children}</body>
    </html>
  );
}
