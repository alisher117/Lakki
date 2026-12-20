# 3. Tailwind theme utilities only

Date: 2026-12-20 · Status: accepted

## Context
The design has a fixed palette, two typefaces and a type scale. Arbitrary values (`text-[37px]`, `bg-[#f7b4d5]`) and custom CSS classes drift from it quickly.

## Decision
All styling is Tailwind utilities in `className`, built from tokens in the `@theme` block of `src/app/globals.css` (colours, fonts, text sizes with line heights, radii, shadows, the paw pattern, two animations). No arbitrary values (`[…]`) and no custom classes. Bare numeric spacing (`h-190`, `max-w-300`) is allowed: it is Tailwind's spacing scale, not an arbitrary value. Strings that repeat (buttons, headings, the container) are shared from `src/ui/styles.ts`.

The one exception is geometry known only at runtime — a meter's fill width, a particle's position and delay — which goes through the `style` prop.

Scroll-driven animation (`animation-timeline`, `animation-range`) has no Tailwind utilities, so `globals.css` defines it once with `@utility`, next to the tokens: `scroll-reveal` (a section's intro and outro) and `scroll-outro` (outro only, for the hero). Components use them like any other utility; a new `@utility` is reviewed once, like a new token, and only for a CSS feature Tailwind cannot express.

## Consequences
A new size or colour is a new token, reviewed once. `grep -rnE 'className=.*\[' src` should return nothing.
