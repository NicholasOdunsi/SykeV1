import { eventCalendarEvents, eventGroups } from "@/lib/mocks/events"
import type { CalendarEvent, PlanDiscovery, PlanSummary } from "@/lib/schemas"

const tobi = { email: "tobi@example.com" }
const zainab = { email: "zainab@example.com" }
const ada = { email: "ada@example.com" }
const kunle = { email: "kunle@example.com" }

function eventsWithPosters(posters: readonly string[]) {
  return posters.flatMap((poster) => {
    const event = eventCalendarEvents.find((entry) => entry.posterSrc?.includes(`/${poster}.`))
    return event ? [event] : []
  })
}

function eventsTitled(...titles: readonly string[]) {
  return titles.flatMap((title) => {
    const event = eventCalendarEvents.find((entry) => entry.title === title)
    return event ? [event] : []
  })
}

function withEvents<T extends Omit<PlanSummary, "eventCount" | "events">>(plan: T, events: CalendarEvent[]) {
  return { ...plan, events, eventCount: events.length }
}

function addedByAmong(events: CalendarEvent[], contributors: readonly string[]) {
  return events.map((event, index) => ({ ...event, addedBy: contributors[index % contributors.length] }))
}

const weekendEvents = eventGroups.flatMap(({ date, events }) => events.map((event) => ({ ...event, date })))

/** The saved-plan rail uses the same events and collaborator data as the card. */
export const planExamples = [
  withEvents(
    { id: "detty-december-crew", name: "Detty December crew", memberCount: 4, category: "Nightlife", joinCode: "K7MQ4XWD", collaborators: [zainab, tobi, ada, kunle] },
    addedByAmong(eventsWithPosters(["dance-eko-2026", "house-arrest", "eko-groove", "grand-opening", "christmas-eve", "young-thug"]), ["You", zainab.email, tobi.email, ada.email, kunle.email, "You"]),
  ),
  withEvents(
    { id: "lagos-weekend", name: "Lagos weekend", memberCount: 2, category: "Weekend", joinCode: "H2VR9CPA", collaborators: [tobi, ada] },
    addedByAmong(eventsWithPosters(["tida-and-friends", "dance-eko-2026", "house-arrest"]), [tobi.email, "You", ada.email]),
  ),
  withEvents(
    { id: "nye-2026", name: "NYE 2026", memberCount: 1, category: "Live music", joinCode: "W5TN3ZEB", collaborators: [kunle] },
    addedByAmong(eventCalendarEvents.filter((event) => event.title === "Greater Lagos Countdown"), [kunle.email]),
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
      creator: "Tobi",
      description: "Free and lower-priced nights out in Lagos.",
      followerCount: 128,
      memberCount: 1,
      category: "Nightlife",
    },
    [...eventsWithPosters(["house-arrest", "eko-groove"]), ...eventsTitled("Greater Lagos Countdown")],
  ),
  withEvents(
    {
      id: "detty-village-nights",
      name: "Big nights at Detty Village",
      creator: "Zainab",
      description: "Wizkid, Lauryn Hill and Young Thug.",
      followerCount: 342,
      memberCount: 2,
      category: "Live music",
    },
    eventsWithPosters(["grand-opening", "summer-walker", "young-thug"]),
  ),
  withEvents(
    {
      id: "lagos-for-the-culture",
      name: "Lagos for the culture",
      creator: "Ada",
      description: "House, amapiano and a Christmas Eve special.",
      followerCount: 87,
      memberCount: 3,
      category: "Culture",
    },
    [...eventsWithPosters(["dance-eko-2026", "tida-and-friends"]), ...eventsTitled("Lagos Biennial", "Aso-Oke Festival")],
  ),
  withEvents(
    {
      id: "christmas-week",
      name: "Christmas week in Lagos",
      creator: "Zainab",
      description: "Lauryn Hill, Christmas Eve and Waje.",
      followerCount: 64,
      memberCount: 1,
      category: "Live music",
    },
    [...eventsWithPosters(["lauryn-hill", "christmas-eve"]), ...eventsTitled("Waje: The Unexpected Christmas")],
  ),
  withEvents(
    {
      id: "weekend-with-the-girls",
      name: "Weekend with the girls",
      creator: "Ada",
      description: "Fashion, house and a Saturday that runs late.",
      followerCount: 156,
      memberCount: 2,
      category: "Weekend",
    },
    [...eventsWithPosters(["eko-groove", "house-arrest"]), ...eventsTitled("African Fashion Week")],
  ),
  withEvents(
    {
      id: "ring-in-2027",
      name: "Ring in 2027",
      creator: "Kunle",
      description: "Young Thug, the countdown and a campfire.",
      followerCount: 41,
      memberCount: 1,
      category: "Nightlife",
    },
    [...eventsWithPosters(["young-thug"]), ...eventsTitled("Greater Lagos Countdown", "Ajido Moohengoh Campfire Festival")],
  ),
] satisfies readonly PlanDiscovery[]

/**
 * Private plans that only a code opens. Search never lists them; typing the code finds one. Sample data
 * for the join flow: the codes here are what someone would have been sent.
 */
export const joinablePlanExamples = [
  withEvents(
    { id: "tobis-birthday", name: "Tobi’s birthday weekend", memberCount: 3, category: "Weekend", visibility: "private", joinCode: "R3NH8TZP", collaborators: [tobi, ada] },
    eventsWithPosters(["tida-and-friends", "dance-eko-2026", "house-arrest"]),
  ),
  withEvents(
    { id: "adas-hen-weekend", name: "Ada’s hen weekend", memberCount: 4, category: "Nightlife", visibility: "private", joinCode: "M6DC2KYF", collaborators: [ada, zainab, kunle] },
    [...eventsWithPosters(["eko-groove", "christmas-eve"]), ...eventsTitled("African Fashion Week")],
  ),
] satisfies readonly PlanSummary[]
