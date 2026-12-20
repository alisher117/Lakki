import type { Locale } from "@/i18n";
import type { HomeContent } from "./model";

/**
 * Where content comes from. Two adapters satisfy it: the Sanity adapter (production) and the seed adapter
 * (local development before Sanity is set up, and tests). See docs/adr/0001-content-source-seam.md.
 */
export interface ContentSource {
  /** The home page and site settings for a locale, or null when that locale has nothing published yet. */
  getHomeContent(locale: Locale): Promise<HomeContent | null>;
}
