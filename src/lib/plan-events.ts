import type { CalendarEvent } from "@/lib/schemas"

/** A plan may contain separate dates or venues for the same named event. */
export function findPlanEventIndex(events: readonly CalendarEvent[], event: CalendarEvent) {
  return events.findIndex(({ date, title, venue }) => date === event.date && title === event.title && venue === event.venue)
}
