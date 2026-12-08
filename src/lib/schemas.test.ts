import { describe, expect, it } from "vitest"
import { accountExample, accountLongName } from "@/lib/mocks/account"
import { davidoExample } from "@/lib/mocks/artists"
import { eventComparisonExample } from "@/lib/mocks/comparison"
import { eventCalendarEvents, eventDirections, eventExample, eventGroups, eventLineupExample, eventMapPins, eventRideOptions, eventSourcesExample } from "@/lib/mocks/events"
import { discoverPlanExamples, planExamples, weekendPlanExample } from "@/lib/mocks/plans"
import { ticketTypesExample, ticketTypesLong, ticketTypesPending, ticketTypesSingle } from "@/lib/mocks/tickets"
import {
  AccountSchema,
  ArtistResultSchema,
  CalendarEventSchema,
  EventComparisonSchema,
  EventDateGroupSchema,
  EventDirectionsSchema,
  EventLineupResultSchema,
  EventMapPinSchema,
  EventResultSchema,
  EventSourcesResultSchema,
  EventTicketsSchema,
  PlanSummarySchema,
  PlanDiscoverySchema,
  RideOptionSchema,
} from "./schemas"

// The mocks are what the design system renders, so they are the best check that the schemas
// describe what the components really take.
describe("schemas accept the mock data", () => {
  it.each([
    ["account", AccountSchema, accountExample],
    ["account with a long name", AccountSchema, accountLongName],
    ["event", EventResultSchema, eventExample],
    ["lineup reply", EventLineupResultSchema, eventLineupExample],
    ["sources reply", EventSourcesResultSchema, eventSourcesExample],
    ["artist", ArtistResultSchema, davidoExample],
    ["comparison", EventComparisonSchema, eventComparisonExample],
    ["directions", EventDirectionsSchema, eventDirections],
    ["tickets", EventTicketsSchema, ticketTypesExample],
    ["tickets (long)", EventTicketsSchema, ticketTypesLong],
    ["tickets (pending)", EventTicketsSchema, ticketTypesPending],
    ["tickets (single)", EventTicketsSchema, ticketTypesSingle],
  ] as const)("%s", (_, schema, data) => {
    expect(schema.safeParse(data).error).toBeUndefined()
  })

  it.each([
    ["date groups", EventDateGroupSchema, eventGroups],
    ["calendar events", CalendarEventSchema, eventCalendarEvents],
    ["map pins", EventMapPinSchema, eventMapPins],
    ["ride options", RideOptionSchema, eventRideOptions],
    ["plans", PlanSummarySchema, [...planExamples, weekendPlanExample]],
    ["discover plans", PlanDiscoverySchema, discoverPlanExamples],
  ] as const)("%s", (_, schema, list) => {
    for (const item of list) expect(schema.safeParse(item).error).toBeUndefined()
  })
})

describe("schemas reject bad data", () => {
  it("requires web URLs in standalone sources", () => {
    const sources = [{ ...eventSourcesExample.sources[0], href: "file:///tmp/source.html" }]
    expect(EventSourcesResultSchema.safeParse({ ...eventSourcesExample, sources }).success).toBe(false)
  })

  it("needs ISO days for dates", () => {
    expect(CalendarEventSchema.safeParse({ ...eventCalendarEvents[0], date: "19 Dec" }).success).toBe(false)
  })

  it("needs at least two events to compare", () => {
    expect(EventComparisonSchema.safeParse({ events: eventComparisonExample.events.slice(0, 1) }).success).toBe(false)
  })

  it("keeps coordinates on the globe", () => {
    expect(EventMapPinSchema.safeParse({ ...eventMapPins[0], lat: 200 }).success).toBe(false)
  })
})

it("keeps email invitations from older plans without treating display names as addresses", () => {
  const plan = PlanSummarySchema.parse({
    ...planExamples[0],
    collaborators: [{ name: "Previously@Example.com" }, { name: "Display name" }, { email: "new@example.com" }],
  })
  expect(plan.collaborators).toEqual([{ email: "Previously@Example.com" }, { email: "new@example.com" }])
})
