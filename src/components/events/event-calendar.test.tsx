import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { eventCalendarEvents } from "@/lib/mocks/events"
import { EventCalendar } from "./event-calendar"

describe("EventCalendar", () => {
  it("lets you tap a day that has events", () => {
    render(<EventCalendar month="2026-12" events={eventCalendarEvents} />)
    expect(screen.getAllByRole("button", { name: /events?$/ }).length).toBeGreaterThan(0)
  })

  it("is only a picture of the month when read only: the days are described but don't open", () => {
    render(<EventCalendar month="2026-12" events={eventCalendarEvents} readOnly />)
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(screen.getAllByRole("img", { name: /events?$/ }).length).toBeGreaterThan(0)
  })
})
