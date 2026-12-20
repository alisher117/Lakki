# 2. Russian only, ready for more locales

Date: 2026-12-20 · Status: accepted

## Context
The site launches in Russian. Kazakh or English may follow, but not now, and locale prefixes in URLs would add routing nobody uses yet.

## Decision
No `[locale]` route segment. `src/i18n/config.ts` lists `locales = ["ru"]`; every content fetch takes a locale; every Sanity document has a `language` field and the singletons have ids `homePage-<locale>` / `siteSettings-<locale>`. Interface strings live in typed dictionaries whose shape is fixed by `ru.ts`.

## Consequences
Adding a locale is: a dictionary file, an entry in `locales`, a `[locale]` segment (or domain) in the app router, and content in Sanity for that language. Nothing in the Studio schema or the content source changes.
