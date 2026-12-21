import { randomUUID } from "node:crypto";
import { after } from "next/server";
import type { SanityClient } from "next-sanity";
import { defaultLocale, getDictionary } from "@/i18n";
import { createWriteClient } from "@/sanity/client";
import { siteUrl } from "@/site-url";
import { formatBookingNotice } from "./notice";
import type { BookingRequest } from "./request";
import { createTelegram, type Telegram } from "./telegram";

/**
 * Where booking requests end up. Two adapters: Sanity (a "bookingRequest" document the salon sees in the Studio)
 * and the server log (development without a write token), optionally followed by a Telegram message to the staff.
 * See docs/adr/0005-booking-inbox-seam.md.
 */
export interface BookingInbox {
  /** Stores the request and returns the id of its document, or null when it was only logged. Throws if it could not be stored. */
  deliver(request: BookingRequest): Promise<string | null>;
}

/**
 * Booking request ids sit under this path. The dataset is public so the site reads content without a token, and
 * Sanity keeps documents whose id has a path private: visitors' phone numbers stay readable only with a token or in the Studio.
 */
export const BOOKING_ID_PATH = "bookingRequest.";

export function sanityInbox(client: SanityClient): BookingInbox {
  return {
    async deliver(request) {
      const _id = `${BOOKING_ID_PATH}${randomUUID()}`;
      await client.create({ _id, _type: "bookingRequest", ...request, status: "new", submittedAt: new Date().toISOString() });
      return _id;
    },
  };
}

export const logInbox: BookingInbox = {
  async deliver(request) {
    console.info("[booking] New request (set SANITY_API_WRITE_TOKEN to store it in Sanity):", request);
    return null;
  },
};

/** Opens a booking request in the embedded Studio (an edit intent, so it works whatever the desk structure). */
export const studioUrl = (id: string) => `${siteUrl}/studio/intent/edit/id=${encodeURIComponent(id)};type=bookingRequest`;

/**
 * Tells the staff about each stored request in their Telegram chat. The message goes out after the response, so the
 * visitor never waits for Telegram; if it fails, that is logged and the request is still in the inbox.
 */
export function withTelegramNotice(inbox: BookingInbox, telegram: Telegram): BookingInbox {
  return {
    async deliver(request) {
      const id = await inbox.deliver(request);
      after(async () => {
        const notice = formatBookingNotice(request, {
          dict: getDictionary(defaultLocale).booking,
          locale: defaultLocale,
          studioUrl: id && studioUrl(id),
        });
        try {
          await telegram.send(notice);
        } catch (error) {
          console.error("[booking] Could not send the Telegram notice:", error);
        }
      });
      return id;
    },
  };
}

/** The inbox for this deployment: Sanity when a write token is configured, the server log otherwise; plus Telegram when a bot is. */
export function selectInbox(): BookingInbox {
  const client = createWriteClient();
  const inbox = client ? sanityInbox(client) : logInbox;
  const telegram = createTelegram();
  return telegram ? withTelegramNotice(inbox, telegram) : inbox;
}
