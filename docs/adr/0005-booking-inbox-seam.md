# 5. Booking requests go to a booking inbox

Date: 2026-12-20 · Status: accepted

## Context
Booking requests must reach the salon. Sanity is already where staff work, but development and a not-yet-configured deploy have no write token.

## Decision
`parseBookingRequest` validates and normalises form data (error codes, not messages, so the form shows them in the visitor's language). The `submitBooking` Server Function hands valid requests to a `BookingInbox`: `sanityInbox` writes a `bookingRequest` document (statuses new → confirmed → done/cancelled, shown under “Заявки” in the Studio); `logInbox` writes to the server log when no `SANITY_API_WRITE_TOKEN` is set. The token stays server-side.

## Consequences
Notifying staff (Telegram, WhatsApp, email) is a decorator around the inbox, or a Sanity webhook on `bookingRequest`, without touching the form. There is no spam protection yet; add a honeypot or rate limit before heavy traffic.

## Amendment (2026-12-21): private ids and Telegram notices
The dataset is public, so the site reads content without a token. Any published document is readable that way, so a request with a plain id would expose the visitor's phone number. `sanityInbox` now stores each request under the id path `bookingRequest.<uuid>`: Sanity serves documents with a path in their id only to authenticated requests (tokens, the Studio), and the Studio lists and edits them like any other.

`withTelegramNotice` wraps the selected inbox when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are set. After the request is stored, it sends the staff chat a booking notice (`formatBookingNotice`: the request, a WhatsApp link and, for a stored request, a Studio edit-intent link) through `after()`. The visitor doesn't wait for Telegram, and a failed notice is logged while the request stays in the inbox. A webhook from Sanity was rejected: it can't fire for logged requests, and it would put the bot token in a second system.
