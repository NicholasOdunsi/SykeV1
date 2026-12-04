import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { discoverPlanExamples, planExamples } from "@/lib/mocks/plans"
import { PlanBanner } from "./plan-banner"

describe("PlanBanner", () => {
  it("shows how many events your plan has, and no dates", () => {
    render(<PlanBanner plan={planExamples[0]} />)
    expect(screen.getByRole("heading", { name: planExamples[0].name })).toBeInTheDocument()
    expect(screen.getByText("6 events")).toBeInTheDocument()
    expect(screen.queryByText(/\d+ dec/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/by you/i)).not.toBeInTheDocument()
  })

  it("names the curator of someone else's plan", () => {
    render(<PlanBanner plan={discoverPlanExamples[0]} />)
    expect(screen.getByText(`By ${discoverPlanExamples[0].creator} · ${discoverPlanExamples[0].eventCount} events`)).toBeInTheDocument()
  })

  it("draws a generated tile, not another event's poster, when an event has none", () => {
    const { container } = render(<PlanBanner plan={planExamples[2]} />)
    expect(screen.getByText("1 event")).toBeInTheDocument()
    expect(container.querySelector("img")).toBeNull()
    expect(container.querySelector("[data-slot=poster-fallback]")).not.toBeNull()
  })

  it("says so when a plan has no events", () => {
    render(<PlanBanner plan={{ ...planExamples[2], events: [], eventCount: 0 }} />)
    expect(screen.getByText("0 events")).toBeInTheDocument()
    expect(screen.getByText("No events yet")).toBeInTheDocument()
  })
})
