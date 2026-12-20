import { describe, expect, it } from "vitest";
import { seedContent } from "./seed-data";
import { mapHomeContent } from "./sanity-source";
import { seedSource } from "./seed-source";

const img = (url: string) => ({ alt: "фото", asset: { url, metadata: { dimensions: { width: 800.4, height: 600 } } } });

/** A query result as Sanity returns it, with the empty fields an editor might leave. */
const result = {
  site: { brandName: "Lakki", footerNote: null, contact: { address: "ул. Абая, 1", hours: null, phone: "+7 701 000 00 00", instagram: null } },
  page: {
    hero: { eyebrow: null, title: "Груминг", lead: "Нежно", primaryCta: { label: "Записаться", href: "#book" }, secondaryCta: { label: "Услуги", href: "#services" } },
    pet: { name: "Лакки", greeting: "Привет!" },
    services: { title: "Услуги", intro: null, items: [{ id: "s1", title: "Купание", description: null, priceFrom: "5 000 ₸", duration: null, image: img("https://cdn.sanity.io/a.jpg") }] },
    process: { title: "Процесс", lead: null, image: img("https://cdn.sanity.io/b.jpg"), steps: null },
    results: { title: "До и после", subtitle: null, photos: [img("https://cdn.sanity.io/c.jpg"), { alt: "без файла", asset: null }] },
    reviews: { title: "Отзывы", items: [{ id: "r1", quote: "Отлично", clientName: "Айгерим", petDescription: null, avatar: null }] },
    booking: { title: "Запись", lead: null },
  },
};

describe("Sanity content source", () => {
  it("turns empty fields into empty strings and lists, and rounds image sizes", () => {
    const content = mapHomeContent(result)!;
    expect(content.site.contact.hours).toBe("");
    expect(content.page.process.steps).toEqual([]);
    expect(content.page.services.items[0]!.image).toEqual({ url: "https://cdn.sanity.io/a.jpg", alt: "фото", width: 800, height: 600 });
    expect(content.page.reviews.items[0]!.avatar).toBeNull();
  });

  it("drops result photos whose file is missing", () => {
    expect(mapHomeContent(result)!.page.results.photos).toHaveLength(1);
  });

  it("returns null when the locale has no documents yet", () => {
    expect(mapHomeContent({ site: null, page: null })).toBeNull();
    expect(mapHomeContent({ site: result.site, page: null })).toBeNull();
  });

  it("fails loudly when a published document misses a required field", () => {
    const broken = { ...result, page: { ...result.page, hero: { ...result.page.hero, title: null } } };
    expect(() => mapHomeContent(broken)).toThrow(/Sanity content is incomplete[\s\S]*hero\.title/);
    const noPhoto = { ...result, page: { ...result.page, services: { ...result.page.services, items: [{ ...result.page.services.items[0], image: null }] } } };
    expect(() => mapHomeContent(noPhoto)).toThrow(/services\.items\[0\]\.image/);
  });
});

describe("seed content source", () => {
  it("serves the Russian starter content", async () => {
    expect(await seedSource.getHomeContent("ru")).toBe(seedContent.ru);
  });
});
