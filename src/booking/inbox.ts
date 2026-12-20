import type { SanityClient } from "next-sanity";
import { createWriteClient } from "@/sanity/client";
import type { BookingRequest } from "./request";

/**
 * Where booking requests end up. Two adapters: Sanity (a "bookingRequest" document the salon sees in the Studio)
 * and the server log (development without a write token). See docs/adr/0005-booking-inbox-seam.md.
 */
export interface BookingInbox {
  /** Stores the request; throws if it could not be stored. */
  deliver(request: BookingRequest): Promise<void>;
}

export function sanityInbox(client: SanityClient): BookingInbox {
  return {
    async deliver(request) {
      await client.create({ _type: "bookingRequest", ...request, status: "new", submittedAt: new Date().toISOString() });
    },
  };
}

export const logInbox: BookingInbox = {
  async deliver(request) {
    console.info("[booking] New request (set SANITY_API_WRITE_TOKEN to store it in Sanity):", request);
  },
};

/** The inbox for this deployment: Sanity when a write token is configured, the server log otherwise. */
export function selectInbox(): BookingInbox {
  const client = createWriteClient();
  return client ? sanityInbox(client) : logInbox;
}
