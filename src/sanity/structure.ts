import type { StructureResolver } from "sanity/structure";
import { locales } from "@/i18n/config";

/** Studio sidebar: the two singletons per locale, then the lists editors work with. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Lakki")
    .items([
      ...locales.flatMap((locale) => {
        const suffix = locales.length > 1 ? ` (${locale.toUpperCase()})` : "";
        return [
          S.listItem()
            .title(`Главная страница${suffix}`)
            .id(`homePage-${locale}`)
            .child(S.document().schemaType("homePage").documentId(`homePage-${locale}`)),
          S.listItem()
            .title(`Настройки сайта${suffix}`)
            .id(`siteSettings-${locale}`)
            .child(S.document().schemaType("siteSettings").documentId(`siteSettings-${locale}`)),
        ];
      }),
      S.divider(),
      S.documentTypeListItem("service").title("Услуги"),
      S.documentTypeListItem("review").title("Отзывы"),
      S.divider(),
      S.documentTypeListItem("bookingRequest").title("Заявки"),
    ]);
