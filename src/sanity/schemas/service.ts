import { defineField, defineType } from "sanity";
import { imageWithAlt, languageField } from "./fields";

export const service = defineType({
  name: "service",
  title: "Услуга",
  type: "document",
  fields: [
    languageField,
    defineField({ name: "title", title: "Название", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Описание", type: "text", rows: 3 }),
    defineField({ name: "priceFrom", title: "Цена от", type: "string", description: "Как показывать на сайте, например «12 000 ₸»" }),
    defineField({ name: "duration", title: "Длительность", type: "string", description: "Например, «2–3 часа»" }),
    imageWithAlt("image", "Фото"),
  ],
  preview: { select: { title: "title", subtitle: "priceFrom", media: "image" } },
});
