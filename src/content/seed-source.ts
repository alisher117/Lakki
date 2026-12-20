import { seedContent } from "./seed-data";
import type { ContentSource } from "./source";

/** Content source that serves the built-in Russian starter content. */
export const seedSource: ContentSource = {
  async getHomeContent(locale) {
    return seedContent[locale] ?? null;
  },
};
