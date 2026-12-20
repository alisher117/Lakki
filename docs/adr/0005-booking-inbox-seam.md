# 5. Booking requests go to a booking inbox

Date: 2026-12-20 · Status: accepted

## Context
Booking requests must reach the salon. Sanity is already where staff work, but development and a not-yet-configured deploy have no write token.

## Decision
`parseBookingRequest` validates and normalises form data (error codes, not messages, so the form shows them in the visitor's language). The `submitBooking` Server Function hands valid requests to a `BookingInbox`: `sanityInbox` writes a `bookingRequest` document (statuses new → confirmed → done/cancelled, shown under “Заявки” in the Studio); `logInbox` writes to the server log when no `SANITY_API_WRITE_TOKEN` is set. The token stays server-side.

## Consequences
Notifying staff (Telegram, WhatsApp, email) is a third adapter, or a Sanity webhook on `bookingRequest`, without touching the form. There is no spam protection yet; add a honeypot or rate limit before heavy traffic.
