import { defineField, defineType } from "sanity";

/** A request from the site's booking form. Created by the server only; staff change its status. */
export const bookingRequest = defineType({
  name: "bookingRequest",
  title: "Заявка",
  type: "document",
  fields: [
    defineField({
      name: "status",
      title: "Статус",
      type: "string",
      initialValue: "new",
      options: {
        list: [
          { title: "Новая", value: "new" },
          { title: "Подтверждена", value: "confirmed" },
          { title: "Выполнена", value: "done" },
          { title: "Отменена", value: "cancelled" },
        ],
        layout: "radio",
      },
    }),
    defineField({ name: "petName", title: "Кличка", type: "string", readOnly: true }),
    defineField({
      name: "petType",
      title: "Питомец",
      type: "string",
      readOnly: true,
      options: { list: [{ title: "Кошка", value: "cat" }, { title: "Собака", value: "dog" }] },
    }),
    defineField({ name: "service", title: "Услуга", type: "string", readOnly: true }),
    defineField({ name: "preferredDate", title: "Желаемая дата", type: "date", readOnly: true }),
    defineField({ name: "phone", title: "Телефон", type: "string", readOnly: true }),
    defineField({ name: "submittedAt", title: "Отправлена", type: "datetime", readOnly: true }),
  ],
  orderings: [{ title: "Сначала новые", name: "submittedDesc", by: [{ field: "submittedAt", direction: "desc" }] }],
  preview: {
    select: { name: "petName", phone: "phone", status: "status", date: "preferredDate" },
    prepare: ({ name, phone, status, date }) => ({
      title: `${name ?? "—"} · ${phone ?? ""}`,
      subtitle: [status === "new" ? "Новая" : status, date].filter(Boolean).join(" · "),
    }),
  },
});
