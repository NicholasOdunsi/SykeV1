import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ticketTypesExample } from "@/lib/mocks/tickets"
import { EventTicketTypes } from "./event-ticket-types"

describe("EventTicketTypes", () => {
  it("lists the ticket types above the button", () => {
    render(<EventTicketTypes {...ticketTypesExample} />)
    expect(screen.getByText("General Access")).toBeInTheDocument()
    expect(screen.getByText("Golden Circle")).toBeInTheDocument()
  })

  it("has a button that just says Get tickets, with no price, linking to the sale", () => {
    render(<EventTicketTypes {...ticketTypesExample} />)
    const button = screen.getByRole("link", { name: "Get tickets" })
    expect(button).toHaveAttribute("href", ticketTypesExample.href)
    expect(button).not.toHaveTextContent("₦")
  })

  it("says the same when no price is known", () => {
    render(<EventTicketTypes href="https://example.com" tickets={[{ name: "General", priceLabel: "Price TBA" }]} />)
    expect(screen.getByRole("link", { name: "Get tickets" })).toBeInTheDocument()
  })
})
