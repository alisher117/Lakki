import { defineField } from "sanity";
import { locales } from "@/i18n/config";

/** The locale a document belongs to. Russian only today; a second locale is a new entry in i18n/config.ts. */
export const languageField = defineField({
  name: "language",
  title: "Язык",
  type: "string",
  initialValue: "ru",
  readOnly: locales.length === 1,
  options: { list: locales.map((l) => ({ title: l.toUpperCase(), value: l })), layout: "radio" },
  validation: (rule) => rule.required(),
});

/** An image with required alt text, which the page reads out to screen readers. */
export const imageWithAlt = (name: string, title: string, required = true) =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Описание для незрячих",
        type: "string",
        validation: (rule) => (required ? rule.required() : rule),
      }),
    ],
    validation: (rule) => (required ? rule.required() : rule),
  });

export const linkField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "object",
    fields: [
      defineField({ name: "label", title: "Текст", type: "string", validation: (rule) => rule.required() }),
      defineField({ name: "href", title: "Ссылка", type: "string", description: "Например, #book или https://…", validation: (rule) => rule.required() }),
    ],
  });
