/**
 * The site's locales. Russian is the default and, for now, the only one.
 * Adding a locale = add its code here, a dictionary in ./dictionaries, and Sanity documents with that `language`
 * (see docs/adr/0002-locale-ready-content.md).
 */
export const locales = ["ru"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ru";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
