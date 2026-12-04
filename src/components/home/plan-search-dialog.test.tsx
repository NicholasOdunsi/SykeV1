import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { discoverPlanExamples, joinablePlanExamples, planExamples } from "@/lib/mocks/plans"
import { PlansView } from "./plans-view"

async function openSearch(props: Partial<React.ComponentProps<typeof PlansView>> = {}) {
  const onJoinPlan = vi.fn()
  render(<PlansView plans={planExamples} discover={discoverPlanExamples} joinable={joinablePlanExamples} onJoinPlan={onJoinPlan} {...props} />)
  await userEvent.click(screen.getByRole("button", { name: "Search plans" }))
  const field = await screen.findByRole("searchbox", { name: "Search plans or enter a code" })
  return { field, onJoinPlan }
}

describe("searching plans and joining with a code", () => {
  it("starts with a hint, and finds your plans and curated ones as you type", async () => {
    const { field } = await openSearch()
    expect(screen.getByRole("heading", { name: "Got a code?" })).toBeInTheDocument()
    await userEvent.type(field, "detty")
    expect(await screen.findByRole("region", { name: "Your plans" })).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Curated plans" })).toBeInTheDocument()
  })

  it("starts with ways in: tap a mood or one of your plans to search it", async () => {
    const { field } = await openSearch()
    await userEvent.click(screen.getByRole("button", { name: "Nightlife" }))
    expect(field).toHaveValue("Nightlife")
    expect(await screen.findByRole("region", { name: "Your plans" })).toBeInTheDocument()
    await userEvent.clear(field)
    await userEvent.click(screen.getByRole("button", { name: "NYE 2026" }))
    expect(field).toHaveValue("NYE 2026")
  })

  it("says so when nothing matches, and never lists a private plan in search", async () => {
    const { field } = await openSearch()
    await userEvent.type(field, "birthday")
    expect(await screen.findByText("No plans match “birthday”.")).toBeInTheDocument()
    expect(screen.queryByText("Tobi’s birthday weekend")).not.toBeInTheDocument()
  })

  it("shows the plan a code opens, and joins it", async () => {
    const { field, onJoinPlan } = await openSearch()
    await userEvent.type(field, "r3nh-8tzp")
    expect(await screen.findByRole("heading", { name: "Plan with code R3NH 8TZP" })).toBeInTheDocument()
    expect(screen.getByText("3 people are in this plan.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Join plan" }))
    expect(onJoinPlan).toHaveBeenCalledWith(joinablePlanExamples[0])
  })

  it("says so for a code that opens nothing, and doesn't offer to join a plan you're already in", async () => {
    const { field } = await openSearch()
    await userEvent.type(field, "AAAAAAAA")
    expect(await screen.findByText(/No plan has the code AAAA AAAA/)).toBeInTheDocument()
    await userEvent.clear(field)
    await userEvent.type(field, "R3NH8TZP")
    expect(await screen.findByRole("button", { name: "Join plan" })).toBeInTheDocument()
  })

  it("tells you when you're already in the plan", async () => {
    const { field } = await openSearch({ plans: [...planExamples, joinablePlanExamples[1]] })
    await userEvent.type(field, "M6DC2KYF")
    expect(await screen.findByText("You’re already in this plan.")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Join plan" })).not.toBeInTheDocument()
  })
})
