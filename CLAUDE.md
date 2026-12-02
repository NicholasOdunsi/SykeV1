# Syke

## Animation: always use the `animate` skill first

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

## Design system

Colors, type, icons, radius and components are documented at `/design`. Corner radius is 4px
everywhere, except fully round shapes (avatars, chips, switches, dots) and the chat composer, which is a
glass pill with a round send button by decision. Type is DM Sans, icons are Phosphor.
