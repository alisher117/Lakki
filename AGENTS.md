<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Lakki project rules

- Read `CONTEXT.md` (domain words) and `docs/adr/` (decisions) before changing structure. Use their vocabulary.
- Styling: Tailwind theme utilities in `className` only. No arbitrary values (`[…]`), no custom CSS classes; add a token to `@theme` in `src/app/globals.css` instead. Runtime geometry only through `style` (ADR 0003).
- Default and only locale is Russian. Visible text comes from Sanity content or the dictionary in `src/i18n/dictionaries/ru.ts`, never hard-coded in components.
- Components get `HomeContent` types, never Sanity documents (ADR 0001). Keep `SANITY_API_WRITE_TOKEN` server-only.
- Pet rules belong in `src/pet/model.ts` with tests; three.js code in `src/pet/scene.ts` (ADR 0004).
- Before finishing: `npm run typecheck && npm test && npm run lint && npm run build`.
