import { z } from "zod";

/** What a visitor sends from the booking form. */
export type BookingRequest = {
  petName: string;
  petType: "cat" | "dog";
  /** A service title from the page, or null for "not sure yet". */
  service: string | null;
  /** YYYY-MM-DD, or null when the visitor left it empty. */
  preferredDate: string | null;
  /** Normalised to +7XXXXXXXXXX. */
  phone: string;
};

export type BookingField = keyof BookingRequest;
export type BookingError = "required" | "tooLong" | "invalidPhone" | "pastDate" | "invalidDate" | "invalidChoice";

export type BookingParseResult = { ok: true; request: BookingRequest } | { ok: false; errors: Partial<Record<BookingField, BookingError>> };

export const UNSURE_SERVICE = "unsure";

/** Kazakhstan numbers: +7 or 8, then 10 digits. Spaces, dashes and brackets are ignored. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  const match = /^(?:\+7|8|7)(\d{10})$/.exec(digits);
  return match ? `+7${match[1]}` : null;
}

const field = (message: BookingError) => z.string({ error: message });

/**
 * Validates the booking form. `services` are the titles shown on the page; `today` (YYYY-MM-DD in the salon's
 * time zone) keeps a date from being in the past. Returns error codes per field; the form shows them in the
 * visitor's language.
 */
export function parseBookingRequest(form: FormData, { services, today }: { services: readonly string[]; today: string }): BookingParseResult {
  const value = (name: string) => {
    const v = form.get(name);
    return typeof v === "string" ? v.trim() : "";
  };

  const schema = z.object({
    petName: field("required").min(1, "required").max(40, "tooLong"),
    petType: z.enum(["cat", "dog"], { error: "invalidChoice" }),
    service: field("invalidChoice").refine((s) => s === UNSURE_SERVICE || services.includes(s), "invalidChoice"),
    preferredDate: field("invalidDate")
      .refine((d) => d === "" || /^\d{4}-\d{2}-\d{2}$/.test(d), "invalidDate")
      .refine((d) => d === "" || d >= today, "pastDate"),
    phone: field("required")
      .min(1, "required")
      .refine((p) => normalizePhone(p) !== null, "invalidPhone"),
  });

  const parsed = schema.safeParse({
    petName: value("petName"),
    petType: value("petType"),
    service: value("service"),
    preferredDate: value("preferredDate"),
    phone: value("phone"),
  });

  if (!parsed.success) {
    const errors: Partial<Record<BookingField, BookingError>> = {};
    for (const issue of parsed.error.issues) {
      const name = issue.path[0] as BookingField;
      errors[name] ??= issue.message as BookingError;
    }
    return { ok: false, errors };
  }

  const d = parsed.data;
  return {
    ok: true,
    request: {
      petName: d.petName,
      petType: d.petType,
      service: d.service === UNSURE_SERVICE ? null : d.service,
      preferredDate: d.preferredDate || null,
      phone: normalizePhone(d.phone)!,
    },
  };
}

/** Today's date in the salon's time zone (Kazakhstan, UTC+5), as YYYY-MM-DD. */
export function salonToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Almaty", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
