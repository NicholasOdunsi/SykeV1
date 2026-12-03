import { davidoExample } from "@/lib/mocks/artists"
import { eventComparisonExample } from "@/lib/mocks/comparison"
import { eventCalendarEvents, eventDirections, eventExample, eventGroups, eventLineupExample, eventMapPins, eventRideOptions, eventSourcesExample, sykeReplyExample } from "@/lib/mocks/events"
import { weekendPlanExample } from "@/lib/mocks/plans"
import { PLANS_ENABLED } from "@/lib/plans-feature"
import { ticketTypesExample, ticketTypesLong, ticketTypesPending, ticketTypesSingle } from "@/lib/mocks/tickets"
import { ChatPartSchema, type ChatPart } from "@/lib/schemas"

export type Scenario = {
  id: string
  /** Tested against what the person typed; the first scenario that matches answers. */
  match: RegExp
  /** What Syke says it's doing while it works, one line at a time. Cute, plain, and about this reply. */
  statuses: readonly string[]
  parts: readonly ChatPart[]
}

/** Checks every part against its schema as the scenario is made, so a mock that drifts fails at once. */
function scenario(definition: Omit<Scenario, "parts"> & { parts: readonly unknown[] }): Scenario {
  return { ...definition, parts: ChatPartSchema.array().parse(definition.parts) }
}

const text = (value: string) => ({ type: "text", text: value })

const ticketsFor = (tickets: { source?: unknown; href: string; tickets: readonly unknown[] }, words: string) => [
  text(words),
  { type: "tickets", ...tickets },
]

/**
 * The scripted replies, in the order they're tried: the specific ones first (asking to compare beats
 * mentioning an event's name), so "tickets for the weekend" is about tickets, and the general list
 * and the fallback come last.
 */
export const scenarios: readonly Scenario[] = [
  scenario({
    id: "directions",
    match: /\b(ride|bolt|indrive|uber|taxi|get there|directions?|drive|route|traffic)\b|how do i get/i,
    statuses: ["Mapping out the route…", "Checking how busy the roads are…", "Finding you a ride…"],
    parts: [
      text("It's about 55 minutes by car from Ikeja. Here's the route, and a few ways to get there."),
      { type: "directions", directions: eventDirections },
      { type: "rides", options: eventRideOptions, summary: `${eventDirections.minutes} min by car` },
    ],
  }),
  scenario({
    id: "weekend-plan",
    match: /\bplan (my|our) weekend\b|\b(generate|make|build|create|put together|curate)\b[^.!?]*\b(?:a |the |my |our )?plan\b[^.!?]*\bweekend\b/i,
    statuses: ["Picking a few events for your plan…", "Putting them in date order…"],
    parts: [
      text("Here’s a Lagos plan for 19–20 December. Open it for the full lineup and ticket links."),
      { type: "plan", plan: weekendPlanExample },
    ],
  }),
  scenario({
    id: "comparison",
    match: /compare|versus|\bvs\b|friends|group|curate|which (one )?is better/i,
    statuses: ["Gathering a few options for the group…", "Lining the best ones up side by side…", "Curating your shortlist…"],
    parts: [
      text("Four events clash on Sunday 20 Dec. Here are two side by side. Use the pickers to swap in another."),
      { type: "comparison", ...eventComparisonExample },
    ],
  }),
  scenario({
    id: "sources",
    match: /\b(sources?|citations?|verify|references?|fact[- ]check)\b|\bofficial\s+(links?|sites?|websites?|pages?)\b|\bwhere (?:did|do) you (?:get|find)\b/i,
    statuses: ["Finding the original sources…"],
    parts: [{ type: "sources", ...eventSourcesExample }],
  }),
  scenario({
    id: "lineup",
    match: /\bline[- ]?ups?\b|\bwho\b[^.!?]*\b(perform(?:s|ing)?|play(?:s|ing)?|headlin(?:es|ers?|ing)|on the bill)\b|\bheadliners?\b/i,
    statuses: ["Checking the announced lineup…"],
    parts: [{ type: "lineup", ...eventLineupExample }],
  }),
  scenario({
    id: "tickets-asake",
    match: /asake/i,
    statuses: ["Searching the web for Asake's tickets…", "Checking what each tier costs…", "Collating the ticket types…"],
    parts: ticketsFor(ticketTypesLong, "Asake has six tiers, from general access to tables. There's no official ticket page yet, so this link goes to the report."),
  }),
  scenario({
    id: "tickets-summer-walker",
    match: /summer walker/i,
    statuses: ["Searching DOT Tix…", "Checking which tickets are left…", "Collating the ticket types…"],
    parts: ticketsFor(ticketTypesPending, "The early bird is sold out, and the other prices aren't out yet."),
  }),
  scenario({
    id: "tickets-groove",
    match: /gro+ve|jetron/i,
    statuses: ["Searching Jetron Ticket…", "Checking the starting price…", "Collating the ticket types…"],
    parts: ticketsFor(ticketTypesSingle, "Jetron lists one ticket for Èkó Groove, from ₦16,150."),
  }),
  scenario({
    id: "tickets",
    match: /\b(tickets?|prices?|costs?|how much|tiers?)\b/i,
    statuses: ["Searching the ticket sites…", "Checking what each tier costs…", "Collating the ticket types…"],
    parts: ticketsFor(ticketTypesExample, "Here are the ticket types for Wizkid's opening night. Prices are from DOT Tix."),
  }),
  scenario({
    id: "artist",
    match: /davido|oriad|artists?|concerts?|tour/i,
    statuses: ["Searching the web for tour dates…", "Checking Davido's official pages…", "Collating the dates…"],
    parts: [text("Davido has three nights at the National Theatre this December."), { type: "artist", artist: davidoExample }],
  }),
  scenario({
    id: "calendar",
    match: /calendar|month|december|\bdec\b|schedule|everything|all events/i,
    statuses: ["Opening up the calendar…", "Collating everything on in December…", "Putting it in order…"],
    parts: [
      text("Here's December in Lagos. Tap a day to see what's on."),
      { type: "calendar", month: "2026-12", events: eventCalendarEvents },
    ],
  }),
  scenario({
    id: "map",
    match: /\b(maps?|near|nearby|around|close)\b/i,
    statuses: ["Looking at what's near you…", "Searching the venue listings…", "Pinning them on the map…"],
    parts: [
      text("Here's what's around Lagos. Tap a poster for details, or expand the map to see it all."),
      { type: "map", pins: eventMapPins },
    ],
  }),
  scenario({
    id: "list",
    match: /weekend|plan|this week|saturday|sunday|tonight|today|what'?s on|list/i,
    statuses: ["Checking what's on this weekend…", "Searching Jetron and DOT Tix…", "Curating the good ones…"],
    parts: [
      text("Here's what's on this weekend. Tap the ticket to buy, or the calendar heart to save one to your plan."),
      { type: "event-list", groups: eventGroups },
    ],
  }),
  scenario({
    id: "fallback",
    match: /[\s\S]*/,
    statuses: ["Having a good look around…", "Searching the web…", "Picking the one I'd go to…"],
    parts: [text(sykeReplyExample), { type: "event", event: eventExample }],
  }),
]

export function pickScenario(message: string): Scenario {
  return scenarios.find(({ id, match }) => (PLANS_ENABLED || id !== "weekend-plan") && match.test(message)) ?? scenarios[scenarios.length - 1]
}
