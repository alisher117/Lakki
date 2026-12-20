import { z } from "zod";

/**
 * The home page's content as the page renders it, whichever content source produced it.
 * Adapters (Sanity, seed) translate their own shapes into these types; components never see a Sanity document.
 */

export const imageSchema = z.object({
  url: z.string().min(1),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type ContentImage = z.infer<typeof imageSchema>;

export const linkSchema = z.object({ label: z.string().min(1), href: z.string().min(1) });
export type ContentLink = z.infer<typeof linkSchema>;

export const siteSettingsSchema = z.object({
  brandName: z.string().min(1),
  contact: z.object({
    address: z.string(),
    hours: z.string(),
    phone: z.string(),
    instagram: z.string(),
  }),
  footerNote: z.string(),
});
export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const serviceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  priceFrom: z.string(),
  duration: z.string(),
  image: imageSchema,
});
export type Service = z.infer<typeof serviceSchema>;

export const reviewSchema = z.object({
  id: z.string().min(1),
  quote: z.string().min(1),
  clientName: z.string().min(1),
  petDescription: z.string(),
  avatar: imageSchema.nullable(),
});
export type Review = z.infer<typeof reviewSchema>;

export const homePageSchema = z.object({
  hero: z.object({
    eyebrow: z.string(),
    title: z.string().min(1),
    lead: z.string(),
    primaryCta: linkSchema,
    secondaryCta: linkSchema,
  }),
  pet: z.object({ name: z.string().min(1), greeting: z.string().min(1) }),
  services: z.object({ title: z.string().min(1), intro: z.string(), items: z.array(serviceSchema) }),
  process: z.object({
    title: z.string().min(1),
    lead: z.string(),
    image: imageSchema,
    steps: z.array(z.object({ title: z.string().min(1), description: z.string() })),
  }),
  results: z.object({ title: z.string().min(1), subtitle: z.string(), photos: z.array(imageSchema) }),
  reviews: z.object({ title: z.string().min(1), items: z.array(reviewSchema) }),
  booking: z.object({ title: z.string().min(1), lead: z.string() }),
});
export type HomePage = z.infer<typeof homePageSchema>;

export const homeContentSchema = z.object({ site: siteSettingsSchema, page: homePageSchema });
export type HomeContent = z.infer<typeof homeContentSchema>;
