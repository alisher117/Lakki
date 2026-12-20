import { defineField, defineType } from "sanity";
import { imageWithAlt, languageField } from "./fields";

export const review = defineType({
  name: "review",
  title: "Отзыв",
  type: "document",
  fields: [
    languageField,
    defineField({ name: "quote", title: "Отзыв", type: "text", rows: 4, validation: (rule) => rule.required() }),
    defineField({
      name: "clientName",
      title: "Имя клиента",
      type: "string",
      description: "Только с согласия клиента",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "petDescription", title: "Питомец", type: "string", description: "Например, «хозяйка мейн-куна Боба»" }),
    imageWithAlt("avatar", "Фото клиента", false),
  ],
  preview: { select: { title: "clientName", subtitle: "petDescription", media: "avatar" } },
});
