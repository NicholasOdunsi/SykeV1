import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { EventComparison } from "@/components/events/event-comparison"
import { eventComparisonExample } from "@/lib/mocks/comparison"

describe("EventComparison", () => {
  it("updates only the selected column and shows when price and tickets are missing", async () => {
    const user = userEvent.setup()
    render(<EventComparison comparison={eventComparisonExample} />)

    const groove = screen.getByRole("article", { name: "Èkó Groove" })
    expect(within(groove).getByText("₦16,150")).toBeInTheDocument()
    expect(within(groove).getAllByRole("term").map((term) => term.textContent))
      .toEqual(["From", "Location", "Date", "Time", "Purchase tickets"])
    expect(within(groove).getByText("Sun 20 Dec")).toBeInTheDocument()
    expect(within(groove).getByText("8 pm – 4 am")).toBeInTheDocument()
    expect(within(groove).getByRole("link", { name: "Jetron Ticket" }))
      .toHaveAttribute("href", "https://www.jetronticket.com/ekogroovedec")

    await user.click(screen.getByRole("button", { name: "Change second event: Èkó Groove" }))
    await user.click(screen.getByRole("button", { name: "Waje · The Unexpected Christmas: Price not published" }))

    const waje = screen.getByRole("article", { name: "Waje · The Unexpected Christmas" })
    expect(within(waje).getByText("National Theatre, Iganmu")).toBeInTheDocument()
    expect(within(waje).getByText("Price not published")).toBeInTheDocument()
    expect(within(waje).queryByRole("link")).not.toBeInTheDocument()
    expect(screen.getByRole("article", { name: "Dance Èkó 2026" })).toBeInTheDocument()
  })

  it("swaps columns when the event from the other column is selected", async () => {
    const user = userEvent.setup()
    render(<EventComparison comparison={eventComparisonExample} />)

    await user.click(screen.getByRole("button", { name: "Change first event: Dance Èkó 2026" }))
    await user.click(screen.getByRole("button", { name: "Èkó Groove: Swap columns" }))

    expect(screen.getAllByRole("article").map((column) => column.getAttribute("aria-label")))
      .toEqual(["Èkó Groove", "Dance Èkó 2026"])
    expect(screen.getByRole("button", { name: "Change first event: Èkó Groove" })).toHaveFocus()
  })
})
