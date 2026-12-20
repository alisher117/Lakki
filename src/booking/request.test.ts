import { describe, expect, it } from "vitest";
import { normalizePhone, parseBookingRequest, salonToday, UNSURE_SERVICE } from "./request";

const services = ["Полный груминг", "Купание и вычёсывание"];
const today = "2026-12-20";

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => f.set(k, v));
  return f;
};

const valid = { petName: "Каспер", petType: "cat", service: "Полный груминг", preferredDate: "2026-12-24", phone: "8 (701) 234-56-78" };

describe("booking request", () => {
  it("accepts a complete request and normalises it", () => {
    expect(parseBookingRequest(form(valid), { services, today })).toEqual({
      ok: true,
      request: { petName: "Каспер", petType: "cat", service: "Полный груминг", preferredDate: "2026-12-24", phone: "+77012345678" },
    });
  });

  it("treats 'not sure' and an empty date as null", () => {
    const result = parseBookingRequest(form({ ...valid, service: UNSURE_SERVICE, preferredDate: "" }), { services, today });
    expect(result.ok && result.request).toMatchObject({ service: null, preferredDate: null });
  });

  it("reports one error code per field", () => {
    const result = parseBookingRequest(form({ petName: "", petType: "fish", service: "Стрижка когтей дракону", preferredDate: "2026-12-01", phone: "123" }), {
      services,
      today,
    });
    expect(result).toEqual({
      ok: false,
      errors: { petName: "required", petType: "invalidChoice", service: "invalidChoice", preferredDate: "pastDate", phone: "invalidPhone" },
    });
  });

  it("rejects overly long names and missing fields", () => {
    const result = parseBookingRequest(form({ ...valid, petName: "К".repeat(41), phone: "" }), { services, today });
    expect(result).toEqual({ ok: false, errors: { petName: "tooLong", phone: "required" } });
  });
});

describe("phone numbers", () => {
  it.each([
    ["+7 701 234 56 78", "+77012345678"],
    ["87012345678", "+77012345678"],
    ["7 (701) 234-56-78", "+77012345678"],
    ["+7 701 234 56", null],
    ["+1 555 123 4567", null],
  ])("%s -> %s", (input, expected) => expect(normalizePhone(input)).toBe(expected));
});

describe("salon date", () => {
  it("uses Kazakhstan time", () => {
    expect(salonToday(new Date("2026-12-20T20:30:00Z"))).toBe("2026-12-21");
  });
});
