"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n";
import { CloseIcon, MenuIcon, PawMark } from "./icons";
import { button, container } from "./styles";

type Props = { brandName: string; dict: Dictionary["nav"] };

/** Sticky pill navigation; links collapse into a menu below `lg`. */
export function SiteHeader({ brandName, dict }: Props) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#services", label: dict.services },
    { href: "#process", label: dict.process },
    { href: "#results", label: dict.results },
    { href: "#reviews", label: dict.reviews },
    { href: "#contact", label: dict.contact },
  ];

  return (
    <header className="sticky top-0 z-30 py-3 md:py-4">
      <div className={container}>
        <nav
          aria-label={dict.label}
          className="flex items-center justify-between gap-4 rounded-full border border-white/90 bg-blush-soft/85 py-2 pr-2 pl-3 shadow-soft backdrop-blur-md"
        >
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
              className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-ink lg:hidden"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>
        {open && (
          <div id="site-menu" className="mt-2 flex flex-col rounded-card bg-white p-3 lg:hidden">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-field px-4 py-3.5 text-body font-semibold text-ink no-underline hover:bg-blush-soft">
                {l.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
