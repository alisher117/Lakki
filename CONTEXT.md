# Lakki — domain glossary

The words this codebase uses for the salon's website. Code, comments, ADRs and reviews use them as defined here.

## The site

- **Home page** — the single public page: hero with Lakki, services, process, results, reviews, booking. `app/(site)/page.tsx`.
- **Locale** — a language the site is published in. Only `ru` today; the default and the fallback. `src/i18n/config.ts`.
- **Dictionary** — the interface strings developers own (button labels, form errors, aria labels), one per locale. Not editable in the Studio. `src/i18n/dictionaries/`.
- **Content** — the texts and photos the salon owns and edits in Sanity: site settings and the home page, with its services and reviews. Always for one locale.
- **Seed content** — the starter content from the design, in code. Rendered until Sanity has published content for the locale; `npm run seed` copies it into Sanity.
- **Placeholder** — a `[BRACKETED]` value in seed content that the salon must replace with a real detail (price, address, a client's name). Never ship one.

## Modules

- **Content source** — where the home page's content comes from. Seam with two adapters: the **Sanity source** and the **seed source**. `src/content/`.
- **Lakki** — the salon's mascot cat in the hero. Two modules:
  - **Pet model** — Lakki's state: **stats** (happiness, fullness, freshness, 5–100), **mood** (derived from the lowest stat), the **line** in the speech bubble, and what each **action** does. Pure, no browser APIs. `src/pet/model.ts`.
  - **Pet scene** — the three.js view: the rigged model, its **clips**, head **look-at**, **eyelids**, **rub** detection. Knows nothing about stats. `src/pet/scene.ts`.
- **Action** — something a visitor does to Lakki: `pat`, `feed`, `play`, `bath`. The model changes stats; the scene plays the matching clip.
- **Pet store** — where Lakki's stats survive between visits. Seam with two adapters: localStorage (the site) and memory (tests).
- **Decay** — stats falling while Lakki is left alone; time counts from when the pet is first shown.
- **Hint** — the line Lakki says once when a stat runs low (“В животике урчит…”), until the next action.
- **Booking request** — what a visitor sends from the booking form: pet name, pet type, service, preferred date, phone (normalised to `+7XXXXXXXXXX`). `src/booking/request.ts`.
- **Booking inbox** — where booking requests end up. Seam with two adapters: Sanity (a `bookingRequest` document under the private id path `bookingRequest.`) and the server log, optionally followed by a **booking notice** in the staff's Telegram chat. `src/booking/inbox.ts`.
- **Salon day** — today's date in Kazakhstan (Asia/Almaty), used to reject past dates.
