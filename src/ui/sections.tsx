import Image from "next/image";
import { BookingForm } from "@/booking/BookingForm";
import { BookServiceLink } from "@/booking/BookServiceLink";
import type { HomePage, SiteSettings } from "@/content";
import type { Dictionary } from "@/i18n";
import { CardDeck } from "./CardDeck";
import { QuoteMark } from "./icons";
import { ResultsCarousel } from "./ResultsCarousel";
import { button, container, text } from "./styles";

/**
 * Server-rendered sections of the home page, in page order. Each section stays still as the target of its anchor;
 * the block inside it moves in and out with the scroll (`scroll-reveal`).
 */

export function ServicesSection({ services, dict }: { services: HomePage["services"]; dict: Dictionary["services"] }) {
  return (
    <section id="services" className={`${container} scroll-mt-30 py-10 md:py-18 lg:scroll-mt-24`}>
      <div className="scroll-reveal flex flex-col gap-6 md:gap-10">
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4">
          <h2 className={text.h2}>{services.title}</h2>
          <p className={`${text.lead} max-w-105`}>{services.intro}</p>
        </div>
        <CardDeck gridClassName="md:grid-cols-3 md:gap-6" showLabel={dict.show}>
          {services.items.map((s) => (
            <article key={s.id} className="flex w-full flex-col overflow-hidden rounded-card bg-white">
              <Image
                src={s.image.url}
                alt={s.image.alt}
                width={s.image.width}
                height={s.image.height}
                sizes="(min-width: 768px) 33vw, 100vw"
                draggable={false}
                className="h-55 w-full object-cover md:h-75"
              />
              <div className="flex grow flex-col gap-2.5 p-5 md:p-6">
                <h3 className={text.h3}>{s.title}</h3>
                <p className={`${text.body} text-plum`}>{s.description}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <p className={text.small}>
                    {dict.priceFrom} {s.priceFrom}
                    {s.duration && ` · ${s.duration}`}
                  </p>
                  <BookServiceLink service={s.title} className={`${button.dark} ${button.small}`}>
                    {dict.book}
                  </BookServiceLink>
                </div>
              </div>
            </article>
          ))}
        </CardDeck>
      </div>
    </section>
  );
}

export function ProcessSection({ process }: { process: HomePage["process"] }) {
  return (
    <section id="process" className={`${container} scroll-mt-30 py-10 md:py-18 lg:scroll-mt-24`}>
      <div className="scroll-reveal grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <Image
          src={process.image.url}
          alt={process.image.alt}
          width={process.image.width}
          height={process.image.height}
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="aspect-square w-full rounded-card object-cover lg:rounded-panel"
        />
        <div className="flex flex-col gap-5">
          <h2 className={text.h2}>{process.title}</h2>
          <p className={text.lead}>{process.lead}</p>
          <ol className="mt-2 flex flex-col">
            {process.steps.map((step, i) => (
              <li key={step.title} className="grid grid-cols-12 gap-4 border-t-2 border-rose-line py-4.5">
                <span className="col-span-2 font-display text-h3 font-semibold text-berry md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <div className="col-span-10 flex flex-col gap-1 md:col-span-11">
                  <h3 className={text.h3}>{step.title}</h3>
                  <p className={`${text.body} text-plum`}>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function ResultsSection({ results, dict }: { results: HomePage["results"]; dict: Dictionary["results"] }) {
  return (
    <section id="results" className="scroll-mt-30 overflow-x-clip py-10 md:py-18 lg:scroll-mt-24">
      <div className="scroll-reveal flex flex-col items-center gap-8 md:gap-10">
        <div className={`${container} flex flex-col gap-3 md:items-center md:text-center`}>
          <h2 className={text.h2}>{results.title}</h2>
          <p className={text.lead}>{results.subtitle}</p>
        </div>
        <ResultsCarousel photos={results.photos} dict={dict} />
      </div>
    </section>
  );
}

export function ReviewsSection({ reviews, dict }: { reviews: HomePage["reviews"]; dict: Dictionary["reviews"] }) {
  return (
    <section id="reviews" className={`${container} scroll-mt-30 py-10 md:py-18 lg:scroll-mt-24`}>
      <div className="scroll-reveal flex flex-col gap-8 md:gap-10">
        <h2 className={`${text.h2} md:text-center`}>{reviews.title}</h2>
        <CardDeck gridClassName="md:grid-cols-3 md:gap-6" showLabel={dict.show}>
          {reviews.items.map((r) => (
            <figure key={r.id} className="m-0 flex w-full flex-col gap-5 rounded-card bg-white p-6 md:p-7">
              <QuoteMark className="text-rose" />
              <blockquote className={`${text.body} m-0 grow`}>{r.quote}</blockquote>
              <figcaption className="flex items-center gap-3 border-t border-petal pt-4">
                {r.avatar ? (
                  <Image src={r.avatar.url} alt="" width={44} height={44} draggable={false} className="size-11 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-blush font-bold">
                    {initials(r.clientName)}
                  </span>
                )}
                <span className="flex flex-col gap-0.5">
                  <span className={text.small}>{r.clientName}</span>
                  <span className="text-small font-medium text-plum">{r.petDescription}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </CardDeck>
      </div>
    </section>
  );
}

export function BookingSection({
  booking,
  site,
  services,
  dict,
}: {
  booking: HomePage["booking"];
  site: SiteSettings;
  services: readonly string[];
  dict: Dictionary["booking"];
}) {
  const contacts = [
    { label: dict.contacts.address, value: site.contact.address },
    { label: dict.contacts.hours, value: site.contact.hours },
    { label: dict.contacts.phone, value: site.contact.phone },
    { label: dict.contacts.instagram, value: site.contact.instagram },
  ].filter((c) => c.value);

  return (
    <section id="book" className={`${container} scroll-mt-30 pt-10 pb-16 md:pt-18 md:pb-24 lg:scroll-mt-24`}>
      {/* The anchor stays still while the card moves in, so a jump to contacts lands right under the header. */}
      <div id="contact" className="scroll-mt-30 lg:scroll-mt-24">
        <div className="scroll-reveal grid grid-cols-1 gap-10 rounded-card bg-white p-6 md:rounded-panel md:p-12 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col gap-5">
            <h2 className={text.h2}>{booking.title}</h2>
            <p className={text.lead}>{booking.lead}</p>
            <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-3.5 text-body">
              {contacts.map((c) => (
                <div key={c.label} className="contents">
                  <dt className="font-bold">{c.label}</dt>
                  <dd className="col-span-2 m-0 font-medium">{c.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <BookingForm services={services} dict={dict} />
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ site, nav }: { site: SiteSettings; nav: Dictionary["nav"] }) {
  const links = [
    { href: "#services", label: nav.services },
    { href: "#process", label: nav.process },
    { href: "#reviews", label: nav.reviews },
    { href: "#book", label: nav.book },
  ];
  return (
    <footer className="bg-ink text-white">
      <div className={`${container} flex flex-col gap-5 py-10 md:flex-row md:flex-wrap md:items-center md:justify-between`}>
        <span className="font-display text-h3 font-bold">{site.brandName}</span>
        <nav aria-label={nav.footerLabel} className="flex flex-wrap gap-6 text-small font-semibold">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-white hover:text-mauve">
              {l.label}
            </a>
          ))}
        </nav>
        <p className="m-0 text-small text-mauve">{site.footerNote}</p>
      </div>
    </footer>
  );
}

function initials(name: string) {
  const letters = name
    .replace(/[^\p{L}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase());
  return letters.slice(0, 2).join("") || "•";
}
