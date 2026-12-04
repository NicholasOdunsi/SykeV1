import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { discoverPlanExamples, planExamples } from "@/lib/mocks/plans"
import { PlanFrame } from "./plan-frame"

describe("PlanFrame", () => {
  it("shows the name, the curator and the number of events, with no follower count", () => {
    const plan = discoverPlanExamples[0]
    render(<PlanFrame plan={plan} />)
    expect(screen.getByRole("heading", { name: plan.name })).toBeInTheDocument()
    expect(screen.getByText(`By ${plan.creator} · ${plan.eventCount} events`)).toBeInTheDocument()
    expect(screen.queryByText(/following|followers/i)).not.toBeInTheDocument()
  })

  it("frames at most three posters", () => {
    const { container } = render(<PlanFrame plan={planExamples[0]} />)
    expect(container.querySelectorAll("img")).toHaveLength(3)
  })

  it("uses the singular for one event", () => {
    render(<PlanFrame plan={planExamples[2]} />)
    expect(screen.getByText("By you · 1 event")).toBeInTheDocument()
  })
})
