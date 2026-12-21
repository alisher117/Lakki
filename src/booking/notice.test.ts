import { describe, expect, it } from "vitest";
import { getDictionary } from "@/i18n";
import { formatBookingNotice } from "./notice";
import type { BookingRequest } from "./request";

const dict = getDictionary("ru").booking;
const request: BookingRequest = { petName: "Каспер", petType: "cat", service: "Полный груминг", preferredDate: "2026-12-24", phone: "+77012345678" };

describe("booking notice", () => {
  it("lists the request with links to WhatsApp and the Studio", () => {
    expect(formatBookingNotice(request, { dict, locale: "ru", studioUrl: "https://lakki.example/studio/intent/edit/id=bookingRequest.1;type=bookingRequest" }))
      .toBe(`<b>🐾 Новая заявка</b>

<b>Кличка питомца:</b> Каспер
<b>Питомец:</b> Кошка
<b>Услуга:</b> Полный груминг
<b>Желаемая дата:</b> чт, 24 декабря
<b>Телефон:</b> +77012345678

<a href="https://wa.me/77012345678">Написать в WhatsApp</a>  ·  <a href="https://lakki.example/studio/intent/edit/id=bookingRequest.1;type=bookingRequest">Открыть в Studio</a>`);
  });

  it("says when the service or date was left open, and drops the Studio link for a logged request", () => {
    const notice = formatBookingNotice({ ...request, petType: "dog", service: null, preferredDate: null }, { dict, locale: "ru", studioUrl: null });
    expect(notice).toContain("<b>Питомец:</b> Собака");
    expect(notice).toContain("<b>Услуга:</b> Пока не знаю");
    expect(notice).toContain("<b>Желаемая дата:</b> не выбрана");
    expect(notice).not.toContain("Studio");
  });

  it("keeps what the visitor typed as text", () => {
    const notice = formatBookingNotice({ ...request, petName: `<a href="https://evil.example">Мурка</a> & Ко` }, { dict, locale: "ru", studioUrl: null });
    expect(notice).toContain("<b>Кличка питомца:</b> &lt;a href=&quot;https://evil.example&quot;&gt;Мурка&lt;/a&gt; &amp; Ко");
    expect(notice.match(/<a /g)).toHaveLength(1);
  });
});
