import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { scenarios } from "@/lib/chat/scenarios"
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
      expect(container.firstElementChild?.children.length).toBe(parts.filter(({ type }) => type !== "plan").length)
      unmount()
    }
  })
})
