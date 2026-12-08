<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Syke: rules for coding agents

Syke is a chat app for planning events in Nigeria. People ask in the chat and Syke answers with
text plus result cards (events, tickets, maps, rides). Stack: Next.js 16 (App Router), React 19,
Tailwind v4, Base UI via shadcn, Phosphor icons, zod, AI SDK, pnpm.

These rules are written to be followed literally. When a rule and your habit disagree, the rule wins.
When something isn't covered, copy what the nearest existing file does.

## 1. Before you write code

1. Find the closest existing example and open it. New result card? Read
   `src/components/events/multiple-event-results.tsx`. New schema? Read `src/lib/schemas.ts`.
2. Check whether a shared part already does the job (section 4). Reuse it. Don't rebuild it.
3. Using a Next.js API (routes, caching, `params`, metadata, server actions)? Read its guide in
   `node_modules/next/dist/docs/` first. `cacheComponents` is on in `next.config.ts`.
4. Adding motion of any kind? Follow section 7 before writing it.
5. Need a new dependency? Ask first. What's already installed: zod, zustand (client state),
   date-fns, sonner (toasts), motion, embla-carousel, mapbox-gl, `@base-ui/react`.

## 2. Where code goes

| What | Where |
| --- | --- |
| Data shape of anything the chat renders | `src/lib/schemas.ts` (zod schema + `z.infer` type) |
| Chat conversation UI (composer, messages, `MessageParts`, `SykeThinking`) | `src/components/chat/` |
| Chat engine: reply types, scripted scenarios, mock engine | `src/lib/chat/` |
| Home screen (`HomeScreen`, `AppShell`, `HomeTopBar`, `HomeSidebar`, `MenuPanel`, `FindPlansMenu`, `SykeLockup`, `PromptSuggestions`) | `src/components/home/` |
| Event result cards and their parts | `src/components/events/` |
| Maps (`MapFrame`, Mapbox canvases) | `src/components/maps/` |
| Theme (`ThemeToggle`, and `ThemeSwitcher`, its bottom-left corner placement on `/design`; the provider is in `src/app/layout.tsx`) | `src/components/theme/` |
| shadcn primitives (Button, Badge, Avatar…) | `src/components/ui/` |
| `/design` page helpers | `src/components/design/` |
| Shared React hooks | `src/hooks/` |
| Pure helpers (formatting, motion, map config) | `src/lib/` (`format.ts`, `motion.ts`, `map.ts`, `utils.ts`) |
| Demo data | `src/lib/mocks/` |
| Pages and routes | `src/app/` |

Dependency direction is one way: `app` → `components` → `hooks` / `lib`. Nothing in `src/lib`
imports from `src/components`. Types for data **never** live in a component file. They live in
`src/lib/schemas.ts`.

## 3. Code style

- File names are kebab-case: `event-ticket-types.tsx`. One exported component per file. Small
  private helpers in the same file are fine.
- Named exports only (`export function EventLineup`). Next.js files (`page.tsx`, `layout.tsx`) are the
  only default exports. So is a module loaded with `next/dynamic`.
- Formatting: double quotes, no semicolons, 2-space indent, trailing commas. Match the file you're in.
- Imports use the `@/` alias, never long `../../` paths. Type-only imports use `import type`.
- Add `"use client"` only when the file uses state, effects, event handlers or browser APIs.
  Server-safe files (`price-tag.tsx`, `event-lineup.tsx`) leave it out. In a file without
  `"use client"`, import icons from `@phosphor-icons/react/ssr`.
- Type props inline (`{ event }: { event: EventResult }`) or as a `XProps` type right above the
  component. No `any`. No non-null `!` unless you just checked the value.
- Merge class names with `cn()` from `@/lib/utils`. Never join class strings by hand.
- Comments explain **why**, not what. Every exported component gets a one-to-three-line JSDoc saying
  what it shows and any non-obvious decision.
- Keep files under about 250 lines. Past that, pull a sub-part into its own file in the same folder.

## 4. Reuse these, don't rebuild them

| Need | Use |
| --- | --- |
| Event artwork, with a generated tile when there's none | `EventPoster` (`events/event-poster.tsx`) |
| The "🏷 From ₦20,000" line | `PriceTag` (`events/price-tag.tsx`) |
| The calendar-heart "save to plan" toggle | `SaveToPlanButton` (`events/save-to-plan-button.tsx`) |
| A "where this came from" pill or popover | `EventSources` (`events/event-sources.tsx`) |
| Artist portraits grid | `EventLineup` (`events/event-lineup.tsx`) |
| A lineup folded to one row that opens to the grid | `EventLineupDisclosure` (`events/event-lineup-disclosure.tsx`) |
| Sources as a list of links that open in a new tab | `EventSourceLinks` (`events/event-source-links.tsx`) |
| Any map with an expand-to-full-screen button | `MapFrame` (`maps/map-frame.tsx`) |
| Buttons and link-styled-as-button | `Button` / `buttonVariants` (`ui/button.tsx`) |
| Naira price as text | `formatPrice` (`lib/format.ts`) |
| Popover, collapsible, dialog | `@base-ui/react` (see `event-sources.tsx`), not Radix |
| Reduced-motion check in React | `usePrefersReducedMotion` (`hooks/`) |

If you copy the same JSX into a second place, stop and extract a shared component instead.

## 5. Data and schemas

- Every result component takes **one** data prop typed from `src/lib/schemas.ts`. Example:
  `{ event }: { event: EventResult }`. Don't take a dozen loose props.
- To add or change a field: edit the schema in `schemas.ts` first, then the component, then the mock.
  `pnpm test` fails if a mock no longer matches its schema.
- Dates are ISO days (`"2026-12-19"`). Format them with a module-level `Intl.DateTimeFormat` using
  `timeZone: "UTC"`, so the day never shifts by time zone. Example: `multiple-event-results.tsx`.
- Numeric prices are whole naira. Display text goes in `priceLabel` / `price` string fields.
- Data from an AI tool or an API is untrusted. Parse it with the schema (`Schema.safeParse`) before
  rendering it.
- Missing data is normal. Optional fields render nothing, or say so plainly ("Not published",
  "Price TBA"). A list component returns `null` when its list is empty. Never invent values.

## 6. UI rules

- **Tokens only.** Type: `text-body`, `text-body-bold`, `text-body-lg`, `text-body-lg-bold`,
  `text-title-group`, `text-title-body`, `text-title-subsection`, `text-title-screen`, `text-xs`.
  Colour: semantic classes (`bg-muted`, `bg-background`, `text-foreground`, `text-muted-foreground`,
  `border-border`) or the grey scale `g0`–`g900`. Don't add new hex colours or pixel font sizes.
  Everything is documented at `/design`.
- **Light and dark**: the site follows the device by default; the Light / System / Dark choice is in the
  sidebar's footer (and at the bottom-left of `/design` from the `lg` width up). Use semantic colours (`bg-background`, `text-foreground`, `bg-muted`) so a
  component works in both; a fixed grey (`g500`) or a hard-coded `bg-white` breaks in dark. Check both.
- **Radius is 4px everywhere**: `rounded-lg` and every other step resolve to it, pills and chips
  included. Dialogs and sheets are the one exception: 8px (`rounded-sheet`). Only avatars, the AI bubble,
  switches and dots are fully round (`rounded-full`).
- **Result cards**: root element gets `data-slot="kebab-name"`, `w-full max-w-chat-result`,
  `rounded-lg bg-muted p-3` and `@container`. Size inner parts with container queries
  (`@[340px]:size-16`), not screen breakpoints, because a card's width depends on the chat column.
- **Images**: `next/image`. Posters and portraits next to a written name are decorative: `alt=""`.
- **Icons**: Phosphor only, with `aria-hidden="true"`. An icon-only button needs an `aria-label` that
  names the thing: `` aria-label={`Tickets for ${event.title}`} ``.
- **Toggles** use `aria-pressed`. Disclosures use `aria-expanded` plus `aria-controls`.
- **Long text** must not break the layout. Use `truncate` with a `title` for one-line names, or
  `[overflow-wrap:anywhere]` for wrapping text. Test with long titles (the `break-ui` skill helps).
- **Copy** is sentence case, short and plain: "Get ticket", "View more", "Ways to get there".
- **Mobile first.** Inputs use `text-body-lg` (16px) so iOS doesn't zoom. Respect
  `env(safe-area-inset-bottom)` for anything docked to the bottom.

## 7. Animation: always use the `animate` skill first

Before writing or changing **any** animation, transition or motion (a button press, a hover, a
popover, a drawer, a toast, the chat intro, thinking states, anything), read and follow
`.agents/skills/animate/SKILL.md`, and `.agents/skills/animate/RECIPES.md` when the request matches
one of its recipes. Run its build sequence in order: gate (should this animate at all), purpose,
tool, properties, easing and duration, interruption and exit, reduced motion.

- Use the easing tokens in `src/app/globals.css` (`--ease-out`, `--ease-in-out`, `--ease-drawer`)
  and the `transition-press` utility for pressable elements. Do not invent curves.
- Never `transition: all`. Name the properties. Remember Tailwind v4 `scale-*`, `translate-*` and
  `rotate-*` set the standalone CSS properties, so those are the names to transition, not `transform`.
- Reduced motion and hover gating ship with the animation, not after.
- To critique existing motion use `review-animations`; to audit the codebase use `improve-animations`.
- The skills came from `npx skills@latest add emilkowalski/skills` (see `skills-lock.json`).

## 8. Recipes

**Add a new result card** (say, a venue card):
1. Add `VenueSchema` and `export type Venue = z.infer<typeof VenueSchema>` to `src/lib/schemas.ts`.
2. Create `src/components/events/venue-card.tsx`. Copy the structure of the nearest card, take
   `{ venue }: { venue: Venue }`, and use the shared parts from section 4.
3. Add a realistic example to `src/lib/mocks/` with `satisfies Venue`, plus an edge case (missing
   optional fields, a very long name).
4. Add a `VenueSchema` line to `src/lib/schemas.test.ts`.
5. Show it on `src/app/design/components/page.tsx`. Every result card has a demo there.

**Add a field to an existing result:** schema → component → mock → check `/design/components`.

**Add a scripted reply** (to see a card in the chat): add a `scenario({...})` to `src/lib/chat/scenarios.ts`
with a `match` regex, a few cute status lines about what Syke is doing, and its parts. Put specific
matches above general ones; the last scenario is the fallback. Each part is checked against
`ChatPartSchema` when the file loads, and `mock-engine.test.ts` has a line per routing example.

**Add a new kind of card to the chat:** add a part to `ChatPartSchema` in `src/lib/schemas.ts`, then a
`case` in `src/components/chat/message-parts.tsx` (TypeScript flags a missing one), then a scenario.

**Return a result from an AI tool:** use the schema from `schemas.ts` as the tool's output schema,
and render the tool part with the matching component. Don't define a second shape for the same data.

**Add a page:** `src/app/<route>/page.tsx`; put it in `src/app/(app)/` to get the sidebar. `/` is the home screen (`src/app/(app)/page.tsx` renders `HomeScreen`); the design system lives at `/design`.

## 9. Tests

- Vitest + Testing Library. Tests sit next to the file: `price-tag.tsx` → `price-tag.test.tsx`.
- Query by role and accessible name (`getByRole("button", { name: "Save … to plan" })`), not by class.
- Test behaviour: what renders for missing data, what a click changes, what a callback receives.
- Anything with logic (formatting, sorting, parsing, state) gets a test. Pure layout doesn't need one.

## 10. Never

- Never put a data type in a component file or import `src/components` from `src/lib`.
- Never hard-code a colour, font size or radius that isn't a token.
- Never use `transition: all`, or add motion without the `animate` skill.
- Never fake data the source didn't give you (prices, times, ticket links).
- Never add a dependency, change `next.config.ts`, or edit generated shadcn files in `ui/` beyond a
  small fix without saying why in your summary.
- Never leave `console.log`, commented-out code, or unused exports behind.
- Never say work is done without running the checks below.

## 11. Definition of done

Run all of these and make sure they pass:

```bash
pnpm typecheck && pnpm lint && pnpm test
```

For a visible change, also open `/design/components` (or the page you changed) at a phone width
(375px) and a desktop width, and look at it. Then summarise what changed, what you checked, and
anything you skipped or couldn't verify.

## Environment

- Package manager: `pnpm`. Dev server: `pnpm dev`.
- Maps need `NEXT_PUBLIC_MAPBOX_TOKEN` in `.env.local` (see `.env.example`). Without it, `MapFrame`
  shows a "Map unavailable" tile and the rest of the page works.
