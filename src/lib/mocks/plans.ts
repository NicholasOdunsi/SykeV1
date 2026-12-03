import { eventCalendarEvents, eventGroups } from "@/lib/mocks/events"
import type { CalendarEvent, PlanDiscovery, PlanSummary } from "@/lib/schemas"

const tobi = { name: "Tobi", portraitSrc: "/plans/avatars/tobi.webp" }
const zainab = { name: "Zainab", portraitSrc: "/plans/avatars/zainab.webp" }
const ada = { name: "Ada", portraitSrc: "/plans/avatars/ada.webp" }
const kunle = { name: "Kunle", portraitSrc: "/plans/avatars/kunle.webp" }

function eventsWithPosters(posters: readonly string[]) {
  return posters.flatMap((poster) => {
    const event = eventCalendarEvents.find((entry) => entry.posterSrc?.endsWith(`/${poster}.webp`))
    return event ? [event] : []
  })
}

function withEvents<T extends Omit<PlanSummary, "eventCount" | "events">>(plan: T, events: CalendarEvent[]) {
  return { ...plan, events, eventCount: events.length }
}

const weekendEvents = eventGroups.flatMap(({ date, events }) => events.map((event) => ({ ...event, date })))

/** The saved-plan rail uses the same events and collaborator data as the card. */
export const planExamples = [
  withEvents(
    { id: "detty-december-crew", name: "Detty December crew", memberCount: 4, category: "Nightlife", collaborators: [zainab, tobi, ada, kunle] },
    eventsWithPosters(["dance-eko-2026", "house-arrest", "eko-groove", "grand-opening", "christmas-eve", "young-thug"]),
  ),
  withEvents(
    { id: "lagos-weekend", name: "Lagos weekend", memberCount: 2, category: "Weekend", collaborators: [tobi, ada] },
    eventsWithPosters(["tida-and-friends", "dance-eko-2026", "house-arrest"]),
  ),
  withEvents(
    { id: "nye-2026", name: "NYE 2026", memberCount: 1, category: "Live music", collaborators: [kunle] },
    eventCalendarEvents.filter((event) => event.title === "Greater Lagos Countdown"),
  ),
] satisfies readonly PlanSummary[]

export const weekendPlanExample = withEvents(
  { id: "syke-lagos-weekend-2026-12-19", name: "Weekend in Lagos", memberCount: 1, category: "Weekend" },
  weekendEvents,
) satisfies PlanSummary

/** Sample public plans. Event dates, venues and ticket links come from the event fixtures. */
export const discoverPlanExamples = [
  withEvents(
    {
      id: "december-on-a-budget",
      name: "Detty December, on a budget",
      creator: tobi.name,
      description: "Free and lower-priced nights out in Lagos.",
      followerCount: 128,
      memberCount: 1,
      category: "Nightlife",
      collaborators: [tobi],
    },
    eventsWithPosters(["house-arrest", "eko-groove"]),
  ),
  withEvents(
    {
      id: "detty-village-nights",
      name: "Big nights at Detty Village",
      creator: zainab.name,
      description: "Wizkid, Lauryn Hill and Young Thug.",
      followerCount: 342,
      memberCount: 2,
      category: "Live music",
      collaborators: [zainab, kunle],
    },
    eventsWithPosters(["grand-opening", "lauryn-hill", "young-thug"]),
  ),
  withEvents(
    {
      id: "lagos-for-the-culture",
      name: "Lagos for the culture",
      creator: ada.name,
      description: "House, amapiano and a Christmas Eve special.",
      followerCount: 87,
      memberCount: 3,
      category: "Culture",
      collaborators: [ada, tobi, zainab],
    },
    eventsWithPosters(["dance-eko-2026", "eko-groove", "christmas-eve"]),
  ),
] satisfies readonly PlanDiscovery[]
