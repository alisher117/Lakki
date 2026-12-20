import { defineField, defineType } from "sanity";
import { languageField } from "./fields";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Настройки сайта",
  type: "document",
  fields: [
    languageField,
    defineField({ name: "brandName", title: "Название", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "contact",
      title: "Контакты",
      type: "object",
      fields: [
        defineField({ name: "address", title: "Адрес", type: "string" }),
        defineField({ name: "hours", title: "Часы работы", type: "string" }),
        defineField({ name: "phone", title: "Телефон", type: "string" }),
        defineField({ name: "instagram", title: "Instagram", type: "string" }),
      ],
    }),
    defineField({ name: "footerNote", title: "Текст в подвале", type: "string" }),
  ],
  preview: { select: { title: "brandName", subtitle: "language" } },
});
