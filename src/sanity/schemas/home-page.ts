import { defineArrayMember, defineField, defineType, type StringRule } from "sanity";
import { imageWithAlt, languageField, linkField } from "./fields";

const required = { validation: (rule: StringRule) => rule.required() };

export const homePage = defineType({
  name: "homePage",
  title: "Главная страница",
  type: "document",
  groups: [
    { name: "hero", title: "Первый экран", default: true },
    { name: "sections", title: "Разделы" },
  ],
  fields: [
    languageField,
    defineField({
      name: "hero",
      title: "Первый экран",
      type: "object",
      group: "hero",
      fields: [
        defineField({ name: "eyebrow", title: "Надзаголовок", type: "string" }),
        defineField({ name: "title", title: "Заголовок", type: "string", ...required }),
        defineField({ name: "lead", title: "Подзаголовок", type: "text", rows: 3 }),
        linkField("primaryCta", "Главная кнопка"),
        linkField("secondaryCta", "Вторая кнопка"),
      ],
    }),
    defineField({
      name: "pet",
      title: "Котик Лакки",
      type: "object",
      group: "hero",
      fields: [
        defineField({ name: "name", title: "Имя", type: "string", ...required }),
        defineField({ name: "greeting", title: "Приветствие", type: "string", ...required }),
      ],
    }),
    defineField({
      name: "services",
      title: "Услуги",
      type: "object",
      group: "sections",
      fields: [
        defineField({ name: "title", title: "Заголовок", type: "string", ...required }),
        defineField({ name: "intro", title: "Вступление", type: "text", rows: 2 }),
        defineField({
          name: "items",
          title: "Услуги",
          type: "array",
          of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
        }),
      ],
    }),
    defineField({
      name: "process",
      title: "Процесс",
      type: "object",
      group: "sections",
      fields: [
        defineField({ name: "title", title: "Заголовок", type: "string", ...required }),
        defineField({ name: "lead", title: "Вступление", type: "text", rows: 2 }),
        imageWithAlt("image", "Фото"),
        defineField({
          name: "steps",
          title: "Шаги",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "step",
              fields: [
                defineField({ name: "title", title: "Шаг", type: "string", ...required }),
                defineField({ name: "description", title: "Описание", type: "text", rows: 2 }),
              ],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "results",
      title: "Результаты",
      type: "object",
      group: "sections",
      fields: [
        defineField({ name: "title", title: "Заголовок", type: "string", ...required }),
        defineField({ name: "subtitle", title: "Подзаголовок", type: "string" }),
        defineField({
          name: "photos",
          title: "Фото",
          type: "array",
          of: [
            defineArrayMember({
              type: "image",
              options: { hotspot: true },
              fields: [defineField({ name: "alt", title: "Описание для незрячих", type: "string", ...required })],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "reviews",
      title: "Отзывы",
      type: "object",
      group: "sections",
      fields: [
        defineField({ name: "title", title: "Заголовок", type: "string", ...required }),
        defineField({
          name: "items",
          title: "Отзывы",
          type: "array",
          of: [defineArrayMember({ type: "reference", to: [{ type: "review" }] })],
        }),
      ],
    }),
    defineField({
      name: "booking",
      title: "Запись",
      type: "object",
      group: "sections",
      fields: [
        defineField({ name: "title", title: "Заголовок", type: "string", ...required }),
        defineField({ name: "lead", title: "Текст", type: "text", rows: 2 }),
      ],
    }),
  ],
  preview: { select: { subtitle: "language" }, prepare: ({ subtitle }) => ({ title: "Главная страница", subtitle }) },
});
