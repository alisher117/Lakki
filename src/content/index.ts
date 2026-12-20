import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n";
import { readClient } from "@/sanity/client";
import type { HomeContent } from "./model";
import { sanitySource } from "./sanity-source";
import { seedSource } from "./seed-source";

export type { ContentImage, ContentLink, HomeContent, HomePage, Review, Service, SiteSettings } from "./model";

/** Cache tag on all content; the Sanity webhook route revalidates it when an editor publishes. */
export const CONTENT_TAG = "content";

/**
 * The home page's content for a locale. Comes from Sanity when it is configured and has published documents
 * for the locale; otherwise from the built-in seed content, so a fresh checkout renders before any setup.
 * Cached for hours and refreshed on publish through the webhook.
 */
export async function getHomeContent(locale: Locale): Promise<HomeContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(CONTENT_TAG);

  if (readClient) {
    const fromSanity = await sanitySource(readClient).getHomeContent(locale);
    if (fromSanity) return fromSanity;
    console.warn(`[content] Sanity has no published site settings or home page for "${locale}" yet: showing seed content. Run \`npm run seed\`.`);
  }
  const fromSeed = await seedSource.getHomeContent(locale);
  if (!fromSeed) throw new Error(`No content for locale "${locale}"`);
  return fromSeed;
}
