/**
 * The salon's Telegram bot, writing to the staff chat. Server-only: TELEGRAM_BOT_TOKEN must never reach the browser.
 * TELEGRAM_CHAT_ID is the person or group the bot writes to (see .env.example).
 */
export type Telegram = {
  /** Sends a message in Telegram's HTML parse mode; throws if Telegram refused it. */
  send(html: string): Promise<void>;
};

/** The bot for this deployment, or null when TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set. */
export function createTelegram(): Telegram | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return null;
  return {
    async send(html) {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(10_000),
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
      // The message names the status and Telegram's reason only: the request URL holds the token.
      if (!response.ok || !result?.ok) throw new Error(`Telegram refused the message: ${response.status} ${result?.description ?? ""}`.trim());
    },
  };
}
