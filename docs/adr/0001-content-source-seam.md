# 1. Content comes through a content source seam

Date: 2026-12-20 · Status: accepted

## Context
The salon edits texts and photos in Sanity, but the project must render on a fresh checkout before anyone creates a Sanity project, and tests should not need network access.

## Decision
Components receive `HomeContent` (zod-validated types in `src/content/model.ts`) and never see Sanity documents. `ContentSource` has two adapters: `sanitySource` (one GROQ query, lenient raw schema, then strict validation) and `seedSource` (starter content in code). `getHomeContent(locale)` picks Sanity when it is configured and has published documents for the locale, else the seed. It is cached with `'use cache'`, `cacheLife('hours')` and the `content` tag, which the Sanity webhook revalidates.

## Consequences
- A half-filled published document fails loudly with a readable error instead of rendering a broken page.
- An empty dataset falls back to seed content with a warning, so the site never shows a blank page during setup.
- Adding a field means touching the model, the query/raw schema, the Studio schema and the seed. The tests in `sanity-source.test.ts` catch mismatches between query results and the model.
