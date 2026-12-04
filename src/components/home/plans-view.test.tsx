import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { discoverPlanExamples, planExamples } from "@/lib/mocks/plans"
import { PlansView } from "./plans-view"

describe("PlansView", () => {
  it("names the two sections", () => {
    render(<PlansView plans={planExamples} discover={discoverPlanExamples} />)
    expect(screen.getByRole("heading", { name: "Your plans" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Explore curated plans" })).toBeInTheDocument()
  })

  it("opens the New plan dialog and hands back the plan it made", async () => {
    const onCreatePlan = vi.fn()
    render(<PlansView plans={planExamples} onCreatePlan={onCreatePlan} />)
    await userEvent.click(screen.getByRole("button", { name: "New plan" }))
    await userEvent.type(await screen.findByRole("textbox", { name: "Plan name" }), "Owambe season")
    await userEvent.click(screen.getByRole("button", { name: "Create plan" }))
    expect(onCreatePlan).toHaveBeenCalledWith(expect.objectContaining({ name: "Owambe season", eventCount: 0 }))
  })

  it("has no New plan button when nothing can create a plan", () => {
    render(<PlansView plans={planExamples} />)
    expect(screen.queryByRole("button", { name: "New plan" })).not.toBeInTheDocument()
  })

  it("remixes a curated plan: the New plan dialog opens filled in, and the plan made there is handed back", async () => {
    const onSavePlan = vi.fn()
    const plan = discoverPlanExamples[0]
    render(<PlansView plans={planExamples} discover={[plan]} onSavePlan={onSavePlan} />)
    await userEvent.click(screen.getByRole("button", { name: `Open ${plan.name}` }))
    await userEvent.click(await screen.findByRole("button", { name: "Remix plan" }))
    expect(await screen.findByRole("textbox", { name: "Plan name" })).toHaveValue(plan.name)
    await userEvent.click(screen.getByRole("button", { name: "Create plan" }))
    expect(onSavePlan).toHaveBeenCalledWith(expect.objectContaining({ name: plan.name, eventCount: plan.eventCount }))
  })
})
