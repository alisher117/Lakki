/**
 * Shared utility strings for elements that repeat across sections. They are plain Tailwind theme utilities
 * (no custom classes, no arbitrary values; see docs/adr/0003-tailwind-theme-only-styling.md).
 */

const buttonBase =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-6 font-sans text-small font-bold no-underline transition active:scale-97 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-berry disabled:cursor-default disabled:opacity-60 motion-reduce:transition-none";

export const button = {
  dark: `${buttonBase} border-ink bg-ink text-white hover:border-berry hover:bg-berry`,
  light: `${buttonBase} border-white bg-white text-ink hover:bg-blush-soft`,
  small: "min-h-11 px-5",
} as const;

export const text = {
  display: "font-display text-display-sm font-bold text-balance md:text-display-md xl:text-display",
  h2: "font-display text-h2-sm font-bold text-balance md:text-h2",
  h3: "font-display text-h3-sm font-semibold md:text-h3",
  lead: "text-lead-sm font-medium text-plum md:text-lead",
  body: "text-body-sm font-medium md:text-body",
  small: "text-small font-semibold",
  cap: "text-cap font-bold uppercase text-berry",
} as const;

export const container = "mx-auto w-full max-w-300 px-5 md:px-10";

/** Horizontal swipe list on phones that becomes a grid from `md` up. */
export const swipeRow = "-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0";
