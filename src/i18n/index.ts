import { defaultLocale, type Locale } from "./config";
import { ru, type Dictionary } from "./dictionaries/ru";

export { defaultLocale, isLocale, locales, type Locale } from "./config";
export type { Dictionary } from "./dictionaries/ru";

const dictionaries: Record<Locale, Dictionary> = { ru };

/** Interface strings for a locale; unknown locales fall back to the default. */
export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}
