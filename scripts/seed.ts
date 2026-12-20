/**
 * Copies the built-in seed content (src/content/seed-data.ts) into Sanity, uploading the photos from public/.
 * Run once after creating the project: `npm run seed`. Needs NEXT_PUBLIC_SANITY_PROJECT_ID and a token with
 * write access (SANITY_API_WRITE_TOKEN) in .env.local. Safe to run again: documents keep fixed ids and are
 * replaced, images are deduplicated by Sanity.
 */
import { createReadStream } from "node:fs";
import { basename, join } from "node:path";
import { createClient } from "@sanity/client";
import { seedContent } from "../src/content/seed-data";
import type { ContentImage } from "../src/content/model";
import { locales } from "../src/i18n/config";
import { isSanityConfigured, sanityEnv } from "../src/sanity/env";

const token = process.env.SANITY_API_WRITE_TOKEN;
if (!isSanityConfigured || !token) {
  console.error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local first (see .env.example).");
  process.exit(1);
}
const client = createClient({ ...sanityEnv, token, useCdn: false });

const uploaded = new Map<string, string>();
async function image(img: ContentImage) {
  let assetId = uploaded.get(img.url);
  if (!assetId) {
    const asset = await client.assets.upload("image", createReadStream(join(process.cwd(), "public", img.url)), { filename: basename(img.url) });
    assetId = asset._id;
    uploaded.set(img.url, assetId);
    console.log(`  uploaded ${img.url}`);
  }
  return { _type: "image", alt: img.alt, asset: { _type: "reference", _ref: assetId } };
}
const key = (i: number) => `k${i}`;

for (const language of locales) {
  const { site, page } = seedContent[language];
  console.log(`Seeding "${language}"…`);
  const tx = client.transaction();

  tx.createOrReplace({ _id: `siteSettings-${language}`, _type: "siteSettings", language, ...site });

  for (const s of page.services.items) {
    tx.createOrReplace({ _id: s.id, _type: "service", language, title: s.title, description: s.description, priceFrom: s.priceFrom, duration: s.duration, image: await image(s.image) });
  }
  for (const r of page.reviews.items) {
    tx.createOrReplace({
      _id: r.id,
      _type: "review",
      language,
      quote: r.quote,
      clientName: r.clientName,
      petDescription: r.petDescription,
      ...(r.avatar ? { avatar: await image(r.avatar) } : {}),
    });
  }

  tx.createOrReplace({
    _id: `homePage-${language}`,
    _type: "homePage",
    language,
    hero: page.hero,
    pet: page.pet,
    services: {
      title: page.services.title,
      intro: page.services.intro,
      items: page.services.items.map((s, i) => ({ _type: "reference", _ref: s.id, _key: key(i) })),
    },
    process: {
      title: page.process.title,
      lead: page.process.lead,
      image: await image(page.process.image),
      steps: page.process.steps.map((step, i) => ({ _type: "step", _key: key(i), ...step })),
    },
    results: {
      title: page.results.title,
      subtitle: page.results.subtitle,
      photos: await Promise.all(page.results.photos.map(async (p, i) => ({ ...(await image(p)), _key: key(i) }))),
    },
    reviews: { title: page.reviews.title, items: page.reviews.items.map((r, i) => ({ _type: "reference", _ref: r.id, _key: key(i) })) },
    booking: page.booking,
  });

  await tx.commit();
}
console.log("Done. Open /studio to edit, and replace the [bracketed] placeholders with the salon's details.");
