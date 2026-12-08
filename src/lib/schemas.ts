import { z } from "zod"
import { JOIN_CODE_PATTERN } from "@/lib/plan-code"

/**
 * The data every chat result renders, as zod schemas. This is the contract between whatever finds
 * events (an AI tool, an API route, a mock) and the components that draw them: tools can use these as
 * their `outputSchema`, routes can parse with them, and the components take the inferred types.
 *
 * Components import types from here, never the other way round, so server code can describe a
 * result without pulling in UI.
 *
 * Dates are ISO days ("2026-12-19") unless a field says it's display text. Prices are whole naira when
 * numeric; `priceLabel` fields are display text ("From ₦20,000", "Free", "Price TBA").
 */

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected an ISO day, e.g. 2026-12-19")
const coordinates = { lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }

/* --- Shared pieces --------------------------------------------------------------------------- */

/** A page the facts came from, or where tickets are sold: "DOT Tix", "Festival FAQs". */
export const EventSourceSchema = z.object({
  label: z.string(),
  href: z.string(),
  iconSrc: z.string().optional(),
  description: z.string().optional(),
})
export type EventSource = z.infer<typeof EventSourceSchema>

const EventSourceLinkSchema = EventSourceSchema.extend({
  href: z.url({ protocol: /^https?$/ }),
})

export const LineupArtistSchema = z.object({
  name: z.string(),
  portraitSrc: z.string().optional(),
})
export type LineupArtist = z.infer<typeof LineupArtistSchema>

export const EventLineupResultSchema = z.object({
  eventTitle: z.string(),
  artists: z.array(LineupArtistSchema),
})
export type EventLineupResultData = z.infer<typeof EventLineupResultSchema>

export const EventSourcesResultSchema = z.object({
  eventTitle: z.string(),
  summary: z.string().optional(),
  sources: z.array(EventSourceLinkSchema),
})
export type EventSourcesResultData = z.infer<typeof EventSourcesResultSchema>

/* --- One event, in full ---------------------------------------------------------------------- */

export const EventDetailsSchema = z.object({
  summary: z.string().optional(),
  schedule: z.array(z.object({ date: isoDay.optional(), label: z.string(), description: z.string() })).optional(),
  lineup: z.array(LineupArtistSchema).optional(),
  entry: z.object({ badge: z.string().optional(), description: z.string() }).optional(),
  sources: z.array(EventSourceSchema).optional(),
})
export type EventDetails = z.infer<typeof EventDetailsSchema>

export const EventResultSchema = z.object({
  title: z.string(),
  posterSrc: z.string(),
  /** The first day of the event, used when saving it to a plan. */
  date: isoDay.optional(),
  /** Display text: "Dec". */
  month: z.string(),
  /** Display text: "19–20". */
  day: z.string(),
  venue: z.string(),
  /** Display text: "6:00 pm WAT". */
  time: z.string(),
  /** Display text, the lowest price: "₦20,000". */
  price: z.string(),
  ticketHref: z.string(),
  details: EventDetailsSchema.optional(),
})
export type EventResult = z.infer<typeof EventResultSchema>

/* --- Many events (list, calendar, map) ------------------------------------------------------- */

export const PlanContributorEmailSchema = z.string().trim().pipe(z.email())

export const EventListEntrySchema = z.object({
  title: z.string(),
  /** Leave out until the event has real artwork; a plain tile is shown instead. */
  posterSrc: z.string().optional(),
  /** The artwork's width divided by its height, when it isn't a portrait: a 3:1 banner is `3`. Lets small crops keep the part with the words. */
  posterAspect: z.number().positive().optional(),
  /** In a plan with collaborators: the contributor's email, or "You" for the owner. */
  addedBy: z.union([PlanContributorEmailSchema, z.literal("You")]).optional().catch(undefined),
  venue: z.string(),
  priceLabel: z.string(),
  ticketHref: z.string(),
  /** The source lists the event but has not supplied a ticket link. */
  ticketHrefIsListing: z.boolean().optional(),
})
export type EventListEntry = z.infer<typeof EventListEntrySchema>

export const EventDateGroupSchema = z.object({
  date: isoDay,
  events: z.array(EventListEntrySchema),
})
export type EventDateGroup = z.infer<typeof EventDateGroupSchema>

export const CalendarEventSchema = EventListEntrySchema.extend({ date: isoDay })
export type CalendarEvent = z.infer<typeof CalendarEventSchema>

export const EventMapPinSchema = CalendarEventSchema.extend({ posterSrc: z.string(), ...coordinates })
export type EventMapPin = z.infer<typeof EventMapPinSchema>

/* --- Artists --------------------------------------------------------------------------------- */

export const ConcertSchema = z.object({
  date: isoDay,
  title: z.string().optional(),
  location: z.string(),
  venue: z.string(),
  /** Display text: "₦80,000–₦2,000,000". */
  priceRange: z.string().optional(),
  ticketHref: z.string(),
})
export type Concert = z.infer<typeof ConcertSchema>

export const ArtistResultSchema = z.object({
  name: z.string(),
  portraitSrc: z.string().optional(),
  spotifyHref: z.string().optional(),
  concerts: z.array(ConcertSchema),
})
export type ArtistResult = z.infer<typeof ArtistResultSchema>

/* --- Tickets --------------------------------------------------------------------------------- */

export const TicketTypeSchema = z.object({
  name: z.string(),
  /** What it includes, a line or two: "First 500 buyers". */
  perks: z.array(z.string()).optional(),
  /** In whole currency units. Leave out when there's no price yet, and say why in `priceLabel`. */
  price: z.number().nonnegative().optional(),
  /** Shown in place of a price: "On request", "Price TBA". */
  priceLabel: z.string().optional(),
  /** A word under the price: "per day", "both days". */
  priceNote: z.string().optional(),
  status: z.enum(["available", "selling-fast", "sold-out"]).optional(),
})
export type TicketType = z.infer<typeof TicketTypeSchema>

export const EventTicketsSchema = z.object({
  tickets: z.array(TicketTypeSchema),
  /** The organiser's ticket page. */
  href: z.string(),
  /** Where tickets are sold. */
  source: EventSourceSchema.optional(),
})
export type EventTickets = z.infer<typeof EventTicketsSchema>

/* --- Comparison ------------------------------------------------------------------------------ */

export const ComparisonEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** A shorter name for the pickers: "Èkó Groove". */
  shortTitle: z.string().optional(),
  posterSrc: z.string().optional(),
  /** Display text: "Sun 20 Dec". */
  date: z.string(),
  /** Display text: "8 pm – 4 am". Leave out when it isn't published. */
  time: z.string().optional(),
  venue: z.string(),
  area: z.string().optional(),
  /** The lowest entry price, in whole currency units. Leave out when it isn't published. */
  price: z.number().nonnegative().optional(),
  /** The platform and direct link for buying this event's tickets. */
  ticketSource: EventSourceSchema.optional(),
  /** "House · Amapiano" */
  sound: z.string().optional(),
  lineup: z.string().optional(),
  /** One thing worth knowing: "18+ · ID required", "Dress code: all black". */
  note: z.string().optional(),
})
export type ComparisonEvent = z.infer<typeof ComparisonEventSchema>

export const EventComparisonSchema = z.object({
  events: z.array(ComparisonEventSchema).min(2),
  /** What the events have in common: "Sun 20 Dec". */
  context: z.string().optional(),
  initialEventIds: z.tuple([z.string(), z.string()]).optional(),
})
export type EventComparisonData = z.infer<typeof EventComparisonSchema>

/* --- Getting there --------------------------------------------------------------------------- */

export const EventDirectionsSchema = z.object({
  event: z.object({ title: z.string(), posterSrc: z.string() }),
  origin: z.object(coordinates),
  destination: z.object({ ...coordinates, name: z.string() }),
  minutes: z.number().nonnegative(),
  /** Display text: "1:05 pm". */
  arriveAround: z.string(),
  /** Road geometry as [lng, lat] pairs, origin to destination. */
  route: z.array(z.tuple([z.number(), z.number()])),
})
export type EventDirectionsData = z.infer<typeof EventDirectionsSchema>

export const RideOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** What happens when you tap it, in a line: "Request a ride in the Bolt app". */
  description: z.string(),
  href: z.string(),
  /** `ride` apps are listed together; `directions` (drive yourself) sits apart below them. Defaults to `ride`. */
  kind: z.enum(["ride", "directions"]).optional(),
  logo: z.object({
    src: z.string(),
    /** Tile colour behind the logo; the logo fills the whole tile when omitted. */
    background: z.string().optional(),
    /** Draw a dark logo in white, for tiles with a brand-colour background. */
    white: z.boolean().optional(),
  }),
})
export type RideOption = z.infer<typeof RideOptionSchema>

/* --- Plans ----------------------------------------------------------------------------------- */

export const PlanCategorySchema = z.enum(["Weekend", "Nightlife", "Day events", "Culture", "Live music"])

const PlanCollaboratorSchema = z.object({
  email: PlanContributorEmailSchema,
})
export type PlanCollaborator = z.infer<typeof PlanCollaboratorSchema>

// Earlier invitations stored the email in `name`. Old display names cannot be used as emails.
const StoredPlanCollaboratorSchema = z.preprocess((value) => {
  if (typeof value === "object" && value !== null && !("email" in value) && "name" in value) {
    return { email: value.name }
  }
  return value
}, PlanCollaboratorSchema.optional().catch(undefined))

/** A plan can carry its events and collaborators, or just the counts from a list response. */
export const PlanSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  memberCount: z.number().int().positive(),
  eventCount: z.number().int().nonnegative(),
  category: PlanCategorySchema.optional(),
  /** The tint the person picked for the cover, a hex from the poster palette. Wins over the category's tint. */
  color: z.string().optional(),
  /** Who can see it. Plans from before this field are treated as private. */
  visibility: z.enum(["public", "private"]).optional(),
  /** The code that lets someone join this plan: 8 characters, kept by the owner. Others never see it. */
  joinCode: z.string().regex(JOIN_CODE_PATTERN).optional(),
  events: z.array(CalendarEventSchema).optional(),
  collaborators: z.array(StoredPlanCollaboratorSchema)
    .transform((people) => people.filter((person) => person !== undefined))
    .optional(),
})
export type PlanSummary = z.infer<typeof PlanSummarySchema>

export const PlanDiscoverySchema = PlanSummarySchema.extend({
  creator: z.string(),
  description: z.string(),
  followerCount: z.number().int().nonnegative(),
  events: z.array(CalendarEventSchema).min(1),
})
export type PlanDiscovery = z.infer<typeof PlanDiscoverySchema>

/* --- Event submissions ---------------------------------------------------------------------- */

/** The ways a promoter or fan can hand Syke an event. Several can describe the same event at once. */
export const SubmissionFormatSchema = z.enum(["image", "text", "csv", "url", "json"])
export type SubmissionFormat = z.infer<typeof SubmissionFormatSchema>

/** The details of an event a submission can fill in. Values are display text, as the person wrote them. */
export const SubmissionFieldSchema = z.enum(["title", "date", "time", "venue", "price", "ticketLink", "lineup", "details"])
export type SubmissionField = z.infer<typeof SubmissionFieldSchema>

export const SubmissionFieldsSchema = z.partialRecord(SubmissionFieldSchema, z.string().min(1))
export type SubmissionFields = z.infer<typeof SubmissionFieldsSchema>

/** One thing the person added: a file, some pasted text or a link, plus whatever details we could read from it. */
export const SubmissionItemSchema = z.object({
  id: z.string(),
  format: SubmissionFormatSchema,
  /** File name, link, or the pasted text itself. */
  name: z.string().min(1),
  fields: SubmissionFieldsSchema,
  /** Browser-only address of an image's preview. Never sent anywhere. */
  previewUrl: z.string().optional(),
})
export type SubmissionItem = z.infer<typeof SubmissionItemSchema>

/** What leaves the browser when someone submits: the merged details and the sources they came from. */
export const EventSubmissionSchema = z.object({
  fields: SubmissionFieldsSchema,
  sources: z.array(z.object({ format: SubmissionFormatSchema, name: z.string().min(1) })).min(1),
})
export type EventSubmission = z.infer<typeof EventSubmissionSchema>

/* --- Account --------------------------------------------------------------------------------- */

/** The signed-in person, as the sidebar shows them. */
export const AccountSchema = z.object({
  name: z.string().min(1),
  /** Their Syke plan, shown under the name. Left out when there isn't one. */
  plan: z.string().min(1).optional(),
  /** Profile picture; initials stand in without one. */
  avatarSrc: z.string().optional(),
})
export type Account = z.infer<typeof AccountSchema>

/* --- A reply, made of parts ------------------------------------------------------------------ */

/**
 * One piece of a reply from Syke: some words, or one of the result cards. A reply is a list of these,
 * in the order they're shown. The mock engine builds them today; an AI tool's output will build the
 * same ones, so the screen and `MessageParts` don't change when the engine does.
 */
export const ChatPartSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string() }),
  z.object({ type: z.literal("event"), event: EventResultSchema }),
  z.object({ type: z.literal("lineup"), ...EventLineupResultSchema.shape }),
  z.object({ type: z.literal("sources"), ...EventSourcesResultSchema.shape }),
  z.object({ type: z.literal("event-list"), groups: z.array(EventDateGroupSchema) }),
  z.object({ type: z.literal("plan"), plan: PlanSummarySchema }),
  z.object({ type: z.literal("calendar"), month: z.string().regex(/^\d{4}-\d{2}$/, "Expected YYYY-MM"), events: z.array(CalendarEventSchema) }),
  z.object({ type: z.literal("map"), pins: z.array(EventMapPinSchema), label: z.string().optional() }),
  z.object({ type: z.literal("artist"), artist: ArtistResultSchema }),
  z.object({ type: z.literal("tickets"), ...EventTicketsSchema.shape }),
  z.object({ type: z.literal("comparison"), ...EventComparisonSchema.shape }),
  z.object({ type: z.literal("directions"), directions: EventDirectionsSchema }),
  z.object({ type: z.literal("rides"), options: z.array(RideOptionSchema), summary: z.string().optional() }),
])
export type ChatPart = z.infer<typeof ChatPartSchema>
