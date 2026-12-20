import { createClient, type SanityClient } from "next-sanity";
import { isSanityConfigured, sanityEnv } from "./env";

/** Read client for published content (CDN). Null until a project ID is configured. */
export const readClient: SanityClient | null = isSanityConfigured
  ? createClient({ ...sanityEnv, useCdn: true, perspective: "published" })
  : null;

/**
 * Write client for booking requests. Server-only: the token must never reach the browser.
 * Null without SANITY_API_WRITE_TOKEN.
 */
export function createWriteClient(): SanityClient | null {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !token) return null;
  return createClient({ ...sanityEnv, useCdn: false, token });
}
