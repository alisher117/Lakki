"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n";
import { PawMark } from "./icons";
import { button, container } from "./styles";

type Props = { brandName: string; dict: Dictionary["nav"] };

/** Menu links come in one after another as the menu opens; it closes all at once. */
const STAGGER = ["delay-40", "delay-60", "delay-80", "delay-100", "delay-120"];

/**
 * Sticky navigation. From `lg` up: a floating pill with every section link.
 * Below `lg`: a full-width bar whose burger slides out every section link, and under the header,
 * sticking with it, the essential sections as floating buttons.
 */
export function SiteHeader({ brandName, dict }: Props) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#services", label: dict.services, essential: true },
    { href: "#process", label: dict.process, essential: false },
    { href: "#results", label: dict.results, essential: true },
    { href: "#reviews", label: dict.reviews, essential: true },
    { href: "#contact", label: dict.contact, essential: true },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    // The header and the section buttons stick together, so the buttons always sit right under the bar.
    <div className="sticky top-0 z-30">
      {/* Dims the page under the open menu; a tap on it closes the menu. */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-0 bg-ink/25 transition-opacity duration-300 ease-fluid lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <header className="relative border-b border-white/90 bg-blush-soft/90 shadow-soft backdrop-blur-md lg:border-0 lg:bg-transparent lg:py-4 lg:shadow-none lg:backdrop-blur-none">
        <nav aria-label={dict.label} className={container}>
          <div className="flex items-center justify-between gap-4 py-1.5 lg:rounded-full lg:border lg:border-white/90 lg:bg-blush-soft/85 lg:py-2 lg:pr-2 lg:pl-3 lg:shadow-soft lg:backdrop-blur-md">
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
            <div className="flex items-center gap-2">
              <a href="#book" className={`${button.dark} ${button.small}`}>
                <span className="md:hidden">{dict.bookShort}</span>
                <span className="hidden md:inline">{dict.book}</span>
              </a>
              <button
                type="button"
                aria-label={open ? dict.closeMenu : dict.openMenu}
                aria-expanded={open}
                aria-controls="site-menu"
                onClick={() => setOpen((v) => !v)}
                className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-ink transition active:scale-94 motion-reduce:transition-none lg:hidden"
              >
                {/* Three bars that fold into a cross: the outer two meet in the middle and turn, the middle one fades. */}
                <span aria-hidden className="relative block h-3 w-4">
                  <span className={`${bar} top-0 ${open ? "translate-y-1.25 rotate-45" : ""}`} />
                  <span className={`${bar} top-1.25 ${open ? "scale-x-0 opacity-0" : ""}`} />
                  <span className={`${bar} bottom-0 ${open ? "-translate-y-1.25 -rotate-45" : ""}`} />
                </span>
              </button>
            </div>
          </div>
          {/* The menu slides down out of the bar's lower edge and goes back up the same way. */}
          <div className="pointer-events-none absolute inset-x-0 top-full overflow-hidden lg:hidden">
            <div
              id="site-menu"
              inert={!open}
              className={`pointer-events-auto border-b border-white/90 bg-blush-soft transition-transform ease-fluid motion-reduce:transition-none ${
                open ? "duration-300" : "-translate-y-full duration-200"
              }`}
            >
              <div className={`${container} flex flex-col py-2`}>
                {links.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-field px-3 py-3.5 text-body font-semibold text-ink no-underline transition ease-fluid hover:bg-white motion-reduce:transition-none ${
                      open ? `duration-300 ${STAGGER[i]}` : "-translate-y-2 opacity-0 duration-150"
                    }`}
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </nav>
      </header>
      {/*
        Floats over the page outside the header; taps between the buttons reach the page underneath.
        Each button is as wide as its label plus an equal share of the row; very narrow phones scroll the row.
      */}
      <nav aria-label={dict.sectionsLabel} className={`${container} pointer-events-none flex gap-1 overflow-x-auto pt-3 pb-1 lg:hidden`}>
        {links
          .filter((l) => l.essential)
          .map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="pointer-events-auto flex min-h-10 flex-auto items-center justify-center rounded-full bg-white px-1.5 inset-ring inset-ring-petal-line text-chip font-semibold whitespace-nowrap text-ink no-underline transition hover:text-berry focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-berry active:bg-blush-soft motion-reduce:transition-none"
            >
              {l.label}
            </a>
          ))}
      </nav>
    </div>
  );
}

/** One bar of the burger icon, as thick and as wide as the old menu icon's strokes. */
const bar = "absolute inset-x-0 h-0.5 rounded-full bg-current transition duration-300 ease-fluid motion-reduce:transition-none";
