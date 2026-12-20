"use server";

import { getHomeContent } from "@/content";
import { defaultLocale } from "@/i18n";
import { selectInbox } from "./inbox";
import { parseBookingRequest, salonToday, type BookingError, type BookingField } from "./request";

/** What the visitor typed, sent back so the form keeps it after a rejected submit. */
export type BookingFormValues = Partial<Record<BookingField, string>>;

export type BookingFormState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: Partial<Record<BookingField, BookingError>>; values: BookingFormValues }
  | { status: "failed"; values: BookingFormValues };

const FIELDS: BookingField[] = ["petName", "petType", "service", "preferredDate", "phone"];

/** Server Function behind the booking form: validates, then hands the request to the inbox. */
export async function submitBooking(_previous: BookingFormState, form: FormData): Promise<BookingFormState> {
  const { page } = await getHomeContent(defaultLocale);
  const values = Object.fromEntries(FIELDS.map((f) => [f, String(form.get(f) ?? "")])) as BookingFormValues;
  const result = parseBookingRequest(form, { services: page.services.items.map((s) => s.title), today: salonToday() });
  if (!result.ok) return { status: "invalid", errors: result.errors, values };
  try {
    await selectInbox().deliver(result.request);
    return { status: "sent" };
  } catch (error) {
    console.error("[booking] Could not store the request:", error);
    return { status: "failed", values };
  }
}
