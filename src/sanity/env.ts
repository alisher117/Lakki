/**
 * Sanity connection settings, read from the environment (see .env.example).
 * Everything works without them: the site renders its seed content and booking requests are logged.
 */
export const sanityEnv = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01",
} as const;

export const isSanityConfigured = /^[a-z0-9-]+$/.test(sanityEnv.projectId);
