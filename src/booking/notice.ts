import type { Dictionary, Locale } from "@/i18n";
import type { BookingRequest } from "./request";

export type BookingNoticeOptions = {
  dict: Dictionary["booking"];
  locale: Locale;
  /** Where the stored request opens in the Studio, or null when it was only logged. */
  studioUrl: string | null;
};

/** Escapes text for Telegram's HTML parse mode, so a pet name like "<b>" stays text. */
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** "2026-12-24" → "чт, 24 декабря". */
const formatDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** The Telegram message (HTML parse mode) that tells the staff about a new booking request. */
export function formatBookingNotice(request: BookingRequest, { dict, locale, studioUrl }: BookingNoticeOptions): string {
  const line = (label: string, value: string) => `<b>${escape(label)}:</b> ${escape(value)}`;
  const link = (href: string, text: string) => `<a href="${escape(href)}">${escape(text)}</a>`;
  const links = [link(`https://wa.me/${request.phone.replace(/\D/g, "")}`, dict.notice.whatsapp)];
  if (studioUrl) links.push(link(studioUrl, dict.notice.open));

  return [
    `<b>${escape(dict.notice.title)}</b>`,
    "",
    line(dict.petName, request.petName),
    line(dict.petType, request.petType === "cat" ? dict.cat : dict.dog),
    line(dict.service, request.service ?? dict.serviceUnsure),
    line(dict.date, request.preferredDate ? formatDate(request.preferredDate, locale) : dict.notice.noDate),
    line(dict.notice.phone, request.phone),
    "",
    links.join("  ·  "),
  ].join("\n");
}
