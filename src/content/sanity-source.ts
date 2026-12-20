import type { SanityClient } from "next-sanity";
import { z } from "zod";
import { homeContentSchema, type ContentImage, type HomeContent } from "./model";
import type { ContentSource } from "./source";

const IMAGE = `{ alt, asset->{ url, metadata { dimensions { width, height } } } }`;

/** One request for everything the home page shows, filtered by the document's language field. */
export const HOME_CONTENT_QUERY = `{
  "site": *[_type == "siteSettings" && language == $locale][0]{
    brandName, footerNote, contact { address, hours, phone, instagram }
  },
  "page": *[_type == "homePage" && language == $locale][0]{
    hero { eyebrow, title, lead, primaryCta { label, href }, secondaryCta { label, href } },
    pet { name, greeting },
    services { title, intro, "items": items[]->{ "id": _id, title, description, priceFrom, duration, "image": image ${IMAGE} } },
    process { title, lead, "image": image ${IMAGE}, steps[] { title, description } },
    results { title, subtitle, "photos": photos[] ${IMAGE} },
    reviews { title, "items": items[]->{ "id": _id, quote, clientName, petDescription, "avatar": avatar ${IMAGE} } },
    booking { title, lead }
  }
}`;

// --- the query result as Sanity returns it: any field an editor left empty comes back as null ---

const text = z.string().nullish().transform((v) => v ?? "");

const image = z
  .object({
    alt: text,
    asset: z
      .object({ url: z.string(), metadata: z.object({ dimensions: z.object({ width: z.number(), height: z.number() }) }) })
      .nullish(),
  })
  .nullish()
  .transform((raw): ContentImage | null =>
    raw?.asset
      ? { url: raw.asset.url, alt: raw.alt, width: Math.round(raw.asset.metadata.dimensions.width), height: Math.round(raw.asset.metadata.dimensions.height) }
      : null,
  );

const link = z.object({ label: text, href: text }).nullish().transform((l) => l ?? { label: "", href: "" });
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((v) => v ?? []);

const rawHomeContent = z.object({
  site: z
    .object({
      brandName: text,
      footerNote: text,
      contact: z
        .object({ address: text, hours: text, phone: text, instagram: text })
        .nullish()
        .transform((c) => c ?? { address: "", hours: "", phone: "", instagram: "" }),
    })
    .nullable(),
  page: z
    .object({
      hero: z.object({ eyebrow: text, title: text, lead: text, primaryCta: link, secondaryCta: link }).nullish(),
      pet: z.object({ name: text, greeting: text }).nullish(),
      services: z
        .object({
          title: text,
          intro: text,
          items: list(z.object({ id: z.string(), title: text, description: text, priceFrom: text, duration: text, image })),
        })
        .nullish(),
      process: z.object({ title: text, lead: text, image, steps: list(z.object({ title: text, description: text })) }).nullish(),
      results: z
        .object({ title: text, subtitle: text, photos: list(image).transform((p) => p.filter((x): x is ContentImage => x !== null)) })
        .nullish(),
      reviews: z
        .object({
          title: text,
          items: list(z.object({ id: z.string(), quote: text, clientName: text, petDescription: text, avatar: image })),
        })
        .nullish(),
      booking: z.object({ title: text, lead: text }).nullish(),
    })
    .nullable(),
});

/**
 * Turns the query result into HomeContent, or null when the locale has no site settings or home page yet.
 * Throws a readable error when a published document misses a required field (a title, a service photo),
 * so a half-filled document fails loudly instead of rendering a broken page.
 */
export function mapHomeContent(result: unknown): HomeContent | null {
  const raw = rawHomeContent.parse(result);
  if (!raw.site || !raw.page) return null;
  const parsed = homeContentSchema.safeParse({ site: raw.site, page: raw.page });
  if (!parsed.success) {
    throw new Error(`Sanity content is incomplete:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

/** Content source backed by a Sanity dataset. */
export function sanitySource(client: SanityClient): ContentSource {
  return {
    async getHomeContent(locale) {
      return mapHomeContent(await client.fetch(HOME_CONTENT_QUERY, { locale }));
    },
  };
}
