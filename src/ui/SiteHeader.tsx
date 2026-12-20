import type { Dictionary } from "@/i18n";
import { PawMark } from "./icons";
import { button, container } from "./styles";

type Props = { brandName: string; dict: Dictionary["nav"] };

/**
 * Sticky navigation. From `lg` up: a floating pill with every section link.
 * Below `lg`: a full-width bar with the essential sections as buttons underneath, one tap away.
 */
export function SiteHeader({ brandName, dict }: Props) {
  const links = [
    { href: "#services", label: dict.services, essential: true },
    { href: "#process", label: dict.process, essential: false },
    { href: "#results", label: dict.results, essential: true },
    { href: "#reviews", label: dict.reviews, essential: true },
    { href: "#contact", label: dict.contact, essential: true },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/90 bg-blush-soft/90 shadow-soft backdrop-blur-md lg:border-0 lg:bg-transparent lg:py-4 lg:shadow-none lg:backdrop-blur-none">
      <nav aria-label={dict.label} className={container}>
        <div className="flex items-center justify-between gap-4 py-1.5 lg:rounded-full lg:py-2 lg:border lg:border-white/90 lg:bg-blush-soft/85 lg:pr-2 lg:pl-3 lg:shadow-soft lg:backdrop-blur-md">
          <a href="#top" aria-label={dict.home} className="flex items-center gap-2.5 no-underline">
            <span className="flex size-10 items-center justify-center rounded-full bg-white">
              <PawMark className="size-6 text-rose" />
            </span>
            <span className="font-display text-h3 font-bold text-ink">{brandName}</span>
          </a>
          <div className="hidden gap-7 lg:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="px-1 py-2.5 text-small font-semibold text-ink no-underline hover:text-berry">
                {l.label}
              </a>
            ))}
          </div>
          <a href="#book" className={`${button.dark} ${button.small}`}>
            <span className="md:hidden">{dict.bookShort}</span>
            <span className="hidden md:inline">{dict.book}</span>
          </a>
        </div>
        {/* Each button is as wide as its label plus an equal share of the row; very narrow phones scroll the row. */}
        <div className="flex gap-1 overflow-x-auto pb-2 lg:hidden">
          {links
            .filter((l) => l.essential)
            .map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="flex min-h-9 flex-auto items-center justify-center rounded-full bg-white px-1.5 text-chip font-semibold whitespace-nowrap text-ink no-underline transition hover:text-berry focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-berry active:bg-blush-soft motion-reduce:transition-none"
              >
                {l.label}
              </a>
            ))}
        </div>
      </nav>
    </header>
  );
}
