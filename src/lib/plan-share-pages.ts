import type { CalendarEvent, PlanSummary } from "@/lib/schemas"

const eventsPerPoster = 7

/** Preview and export use the same format, based on the total events in the plan. */
export function planSharePosterSize(eventCount: number) {
  const featured = eventCount === 1 || eventCount === 2
  return { featured, width: 1080, height: featured ? 1350 : 1920 }
}

/** Keeps each ticket legible and avoids leaving a single event on the last page. */
export function planSharePages(events: readonly CalendarEvent[]) {
  const ordered = [...events].sort((a, b) => a.date.localeCompare(b.date))
  const pageCount = Math.ceil(ordered.length / eventsPerPoster)
  return Array.from({ length: pageCount }, (_, index) =>
    ordered.slice(Math.ceil(index * ordered.length / pageCount), Math.ceil((index + 1) * ordered.length / pageCount)),
  )
}

/** Formats a plan code when the share feature receives one from the plan. */
export function planShareCode(plan: PlanSummary) {
  if (!("joinCode" in plan) || typeof plan.joinCode !== "string" || !plan.joinCode) return undefined
  return `${plan.joinCode.slice(0, 4)} ${plan.joinCode.slice(4)}`
}

const cities = /\b(Lagos|Abuja|Port Harcourt|Ibadan|Kano|Enugu|Benin City|Calabar|Uyo|Asaba|Abeokuta|Owerri|Jos|Kaduna|Warri)\b/i
const lagosAreas = /\b(Ikeja|Ilubirin|Lekki|Victoria Island|Onikan|Iganmu|Badagry|Ikoyi|Yaba|Surulere)\b/i

/** The share image has room for the city. Venues without a recognizable city can omit it. */
export function planShareCity(venue: string) {
  const city = cities.exec(venue)?.[0]
  if (city) return city.toLowerCase().replace(/\b\w/g, (initial) => initial.toUpperCase())
  return lagosAreas.test(venue) ? "Lagos" : undefined
}
