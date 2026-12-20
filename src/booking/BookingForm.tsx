"use client";

import { useActionState, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import { button, text } from "@/ui/styles";
import { submitBooking, type BookingFormState } from "./actions";
import { useChosenService } from "./chosen-service";
import { UNSURE_SERVICE, type BookingField } from "./request";

type Props = { services: readonly string[]; dict: Dictionary["booking"] };

/** The booking form, or the thank-you note once a request went through. */
export function BookingForm(props: Props) {
  const [round, setRound] = useState(0);
  return <BookingRound key={round} {...props} onAgain={() => setRound((n) => n + 1)} />;
}

const inputClass =
  "h-13 w-full rounded-field border-2 border-petal-line bg-blush-mist px-4 font-sans text-body font-medium text-ink focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-berry aria-invalid:border-berry";

function BookingRound({ services, dict, onAgain }: Props & { onAgain: () => void }) {
  const [state, action, pending] = useActionState<BookingFormState, FormData>(submitBooking, { status: "idle" });
  const chosen = useChosenService();
  const errors = state.status === "invalid" ? state.errors : {};
  const values = state.status === "invalid" || state.status === "failed" ? state.values : {};
  const error = (name: BookingField) =>
    errors[name] ? (
      <span id={`${name}-error`} className="text-small font-semibold text-berry">
        {dict.errors[errors[name]]}
      </span>
    ) : null;
  const describedBy = (name: BookingField) => (errors[name] ? `${name}-error` : undefined);

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start justify-center gap-4 rounded-card bg-blush-soft p-8">
        <h3 className={text.h3}>{dict.sentTitle}</h3>
        <p className={`${text.body} text-plum`}>{dict.sentText}</p>
        <button type="button" onClick={onAgain} className={`${button.light} border-ink`}>
          {dict.again}
        </button>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="grid min-w-0 grid-cols-1 content-start gap-4.5 md:grid-cols-2">
      <Field label={dict.petName} htmlFor="petName">
        <input
          id="petName"
          name="petName"
          autoComplete="off"
          placeholder={dict.petNamePlaceholder}
          defaultValue={values.petName}
          required
          maxLength={40}
          aria-invalid={Boolean(errors.petName)}
          aria-describedby={describedBy("petName")}
          className={inputClass}
        />
        {error("petName")}
      </Field>

      <fieldset className="flex flex-col gap-2" aria-describedby={describedBy("petType")}>
        <legend className="mb-2 text-small font-semibold">{dict.petType}</legend>
        <div className="flex gap-2">
          {(["cat", "dog"] as const).map((type) => (
            <label
              key={type}
              className="flex h-13 flex-1 cursor-pointer items-center justify-center rounded-field border-2 border-petal-line bg-blush-mist text-body-sm font-semibold text-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-berry"
            >
              <input type="radio" name="petType" value={type} defaultChecked={type === (values.petType ?? "cat")} className="sr-only" />
              {dict[type]}
            </label>
          ))}
        </div>
        {error("petType")}
      </fieldset>

      <Field label={dict.service} htmlFor="service" wide>
        <select
          id="service"
          name="service"
          key={chosen ?? "none"}
          defaultValue={values.service ?? (chosen && services.includes(chosen) ? chosen : (services[0] ?? UNSURE_SERVICE))}
          aria-invalid={Boolean(errors.service)}
          aria-describedby={describedBy("service")}
          className={inputClass}
        >
          {services.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value={UNSURE_SERVICE}>{dict.serviceUnsure}</option>
        </select>
        {error("service")}
      </Field>

      <Field label={dict.date} htmlFor="preferredDate">
        <input
          id="preferredDate"
          name="preferredDate"
          type="date"
          defaultValue={values.preferredDate}
          aria-invalid={Boolean(errors.preferredDate)}
          aria-describedby={describedBy("preferredDate")}
          // iOS gives native date inputs a minimum width wider than a phone's field: drop the native look so it fits.
          className={`${inputClass} block min-w-0 appearance-none`}
        />
        {error("preferredDate")}
      </Field>

      <Field label={dict.phone} htmlFor="phone">
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+7"
          defaultValue={values.phone}
          required
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={describedBy("phone")}
          className={inputClass}
        />
        {error("phone")}
      </Field>

      {state.status === "failed" && (
        <p role="alert" className="text-small font-semibold text-berry md:col-span-2">
          {dict.failed}
        </p>
      )}

      <button type="submit" disabled={pending} className={`${button.dark} min-h-14 text-body md:col-span-2`}>
        {pending ? dict.sending : dict.submit}
      </button>
    </form>
  );
}

function Field({ label, htmlFor, wide, children }: { label: string; htmlFor: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${wide ? "md:col-span-2" : ""}`}>
      <label htmlFor={htmlFor} className="text-small font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}
