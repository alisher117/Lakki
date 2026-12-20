# Lakki — сайт груминг-салона

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Sanity 7 (Studio at `/studio`) · three.js (interactive 3D cat Lakki).
The site is in Russian; the structure is ready for more languages.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000, works without Sanity (seed content)
```

## Connecting Sanity

1. Create a project: `npx sanity@latest init --env .env.local` (or at sanity.io/manage). Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SANITY_PROJECT_ID`.
2. In sanity.io/manage → API: add `http://localhost:3000` (and the production address) to **CORS origins** with credentials; create a token with **Editor** rights → `SANITY_API_WRITE_TOKEN`.
3. Copy the starter content and photos: `npm run seed`.
4. Edit at `http://localhost:3000/studio`. Replace every `[BRACKETED]` placeholder (prices, address, hours, reviews) with real details. Publish real reviews only with the client's consent.
5. Production: add a webhook in sanity.io/manage → API → Webhooks: `POST https://<site>/api/revalidate`, on create/update/delete, with a secret → `SANITY_REVALIDATE_SECRET`. Published changes then appear within seconds (otherwise within an hour).

Without a write token, booking requests are printed to the server log; with one they appear in the Studio under **Заявки**.

## Scripts

| | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest: pet model, booking validation, content mapping |
| `npm run lint` | ESLint |
| `npm run seed` | Copy seed content into Sanity |

## Structure

```
src/
  app/(site)/        page and layout of the public site
  app/studio/        embedded Sanity Studio
  app/api/revalidate Sanity webhook → revalidateTag("content")
  content/           content model + content source (Sanity | seed)
  pet/               Lakki: pure model, three.js scene, hero component
  booking/           booking request validation, inbox (Sanity | log), form
  i18n/              locales and interface dictionaries
  sanity/            env, clients, schemas, Studio structure
  ui/                header, sections, carousel, icons, shared utility strings
public/models/lakki.glb   rigged cat (head, ears, tail, paws; clips idle/pat/feed/play/bath)
```

Domain words are defined in `CONTEXT.md`; architecture decisions are in `docs/adr/`.

## Styling rule

Only Tailwind utilities built from the theme tokens in `src/app/globals.css`: no arbitrary values like `w-[123px]`, no custom classes. See ADR 0003.
