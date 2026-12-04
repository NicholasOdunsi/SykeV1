import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { pickScenario, scenarios } from "@/lib/chat/scenarios"
import { weekendPlanExample } from "@/lib/mocks/plans"
import { MessageParts } from "./message-parts"

describe("MessageParts", () => {
  it("draws words and cards in the order they came", () => {
    const { container } = render(
      <MessageParts parts={scenarios.find(({ id }) => id === "list")!.parts} />,
    )
    const slots = [...container.querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot"))
    expect(slots.indexOf("syke-reply")).toBeLessThan(slots.indexOf("multiple-event-results"))
    expect(screen.getByRole("list", { name: "Events by date" })).toBeInTheDocument()
  })

  it("draws every scenario's parts without throwing", () => {
    for (const { parts } of scenarios) {
      const { container, unmount } = render(<MessageParts parts={parts} />)
      expect(container.firstElementChild?.children.length).toBe(parts.length)
      unmount()
    }
  })

  it("shows direct sources without repeating the event’s ticket card", () => {
    render(<MessageParts parts={pickScenario("Where can I verify the Dance Èkó lineup and entry rules?").parts} />)

    expect(screen.getByRole("link", { name: /Official lineup/ })).toHaveAttribute("href", "https://danceeko.com/#lineup")
    expect(screen.getByRole("link", { name: /Festival FAQs/ })).toHaveAttribute("target", "_blank")
    expect(screen.queryByRole("link", { name: /Get ticket/i })).not.toBeInTheDocument()
  })

  it("lets focused replies explain missing data", () => {
    render(<MessageParts parts={[
      { type: "lineup", eventTitle: "Lagos Biennial", artists: [] },
      { type: "sources", eventTitle: "Lagos Biennial", sources: [] },
    ]} />)

    expect(screen.getByText("The lineup hasn’t been announced yet.")).toBeInTheDocument()
    expect(screen.getByText("No sources are available for this event.")).toBeInTheDocument()
  })

  it("keeps saving and opening a suggested plan as separate actions", async () => {
    const user = userEvent.setup()
    const onSavePlan = vi.fn()
    const parts = [{ type: "plan", plan: weekendPlanExample }] as const
    const { rerender } = render(<MessageParts parts={parts} onSavePlan={onSavePlan} />)

    await user.click(screen.getByRole("button", { name: "Save plan" }))
    expect(onSavePlan).toHaveBeenCalledWith(weekendPlanExample)
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    rerender(<MessageParts parts={parts} onSavePlan={onSavePlan} savedPlanIds={new Set([weekendPlanExample.id])} />)

    expect(screen.getByRole("button", { name: "Plan saved" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "View plan" }))
    expect(await screen.findByRole("dialog", { name: weekendPlanExample.name })).toBeVisible()
  })
})
