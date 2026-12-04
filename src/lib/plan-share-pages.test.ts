import { describe, expect, it } from "vitest"
import { planShareCity, planShareCode, planSharePages, planSharePosterSize } from "@/lib/plan-share-pages"
import type { CalendarEvent } from "@/lib/schemas"

function events(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    date: `2026-12-${String(index + 1).padStart(2, "0")}`,
    title: `Event ${index + 1}`,
    venue: "Lagos",
    priceLabel: "Free",
    ticketHref: "",
  } satisfies CalendarEvent))
}

describe("plan share posters", () => {
  it("keeps seven events on one page and balances larger lists without dropping events", () => {
    expect(planSharePages([])).toEqual([])
    expect(planSharePages(events(7))).toEqual([events(7)])
    expect(planSharePages(events(8)).map((page) => page.length)).toEqual([4, 4])
    const longer = events(15).reverse()
    const pages = planSharePages(longer)
    expect(pages.map((page) => page.length)).toEqual([5, 5, 5])
    expect(pages.flat()).toEqual(events(15))
    expect(longer[0].title).toBe("Event 15")
  })

  it("reserves the compact featured format for one or two events", () => {
    expect(planSharePosterSize(1)).toEqual({ featured: true, width: 1080, height: 1350 })
    expect(planSharePosterSize(2)).toEqual(planSharePosterSize(1))
    expect(planSharePosterSize(3)).toEqual({ featured: false, width: 1080, height: 1920 })
    expect(planSharePosterSize(4)).toEqual(planSharePosterSize(3))
  })

  it("prints a plan code only when one is available", () => {
    const plan = { id: "lagos-weekend", name: "Lagos weekend", memberCount: 1, eventCount: 2 }
    const withCode = { ...plan, joinCode: "H2VR9CPA" }
    expect(planShareCode(plan)).toBeUndefined()
    expect(planShareCode(withCode)).toBe("H2VR 9CPA")
  })

  it("uses a recognized city from the venue", () => {
    expect(planShareCity("Eko Convention Centre, Victoria Island")).toBe("Lagos")
    expect(planShareCity("A venue in abuja")).toBe("Abuja")
    expect(planShareCity("Town Hall")).toBeUndefined()
  })
})
