import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { SingleEventResult } from "@/components/events/single-event-result"
import { eventExample } from "@/lib/mocks/events"
import { EventResultDetails } from "./event-result-details"

async function open() {
  await userEvent.click(screen.getByRole("button", { name: /View more/ }))
}

describe("EventResultDetails", () => {
  it("shows date, time, location and price once, with the entry note inside the details", async () => {
    render(<SingleEventResult event={eventExample} />)
    expect(screen.getByText(eventExample.time)).toBeVisible()
    await open()

    expect(screen.getByText(eventExample.day)).toBeInTheDocument()
    expect(screen.getByText(eventExample.time)).toBeInTheDocument()
    expect(screen.getByText(eventExample.venue)).toBeInTheDocument()
    expect(screen.getByText("From ₦20,000")).toBeInTheDocument()
    expect(screen.queryByText("When")).not.toBeInTheDocument()
    expect(screen.queryByText("Where")).not.toBeInTheDocument()
    expect(screen.getByText("18+")).toBeInTheDocument()
    expect(screen.getByText("Valid government ID required")).toBeInTheDocument()
  })

  it("lists each day's sound beside the summary", async () => {
    render(<EventResultDetails event={eventExample} />)
    await open()
    expect(screen.getByText(/two-day festival for house and amapiano/)).toBeInTheDocument()
    const schedule = within(screen.getByRole("list", { name: "Schedule" }))
    expect(schedule.getByText("Sat")).toHaveAttribute("datetime", "2026-12-19")
    expect(schedule.getByText("Afrohouse and Afrotech")).toBeInTheDocument()
    expect(schedule.getByText("Amapiano and Afropiano")).toBeInTheDocument()
  })

  it("uses the published schedule label if its date is invalid or missing", async () => {
    render(<EventResultDetails event={{
      ...eventExample,
      details: {
        schedule: [
          { date: "2026-13-19", label: "Opening night", description: "Afrohouse" },
          { label: "Closing night", description: "Amapiano" },
        ],
      },
    }} />)
    await open()
    const schedule = within(screen.getByRole("list", { name: "Schedule" }))
    expect(schedule.getByText("Opening night")).toBeInTheDocument()
    expect(schedule.getByText("Closing night")).toBeInTheDocument()
    expect(screen.queryByText(eventExample.time)).not.toBeInTheDocument()
  })

  it("folds the lineup to a row and opens the full grid on tap", async () => {
    render(<EventResultDetails event={eventExample} />)
    await open()
    const toggle = screen.getByRole("button", { name: /Announced lineup/ })
    expect(toggle).toHaveTextContent("Heavy-K, Phaphane, Jnr SA +3")
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Sounds of Ace")).toBeInTheDocument()
  })

  it("makes the sources real links that open in a new tab", async () => {
    render(<EventResultDetails event={eventExample} />)
    await open()
    const links = within(screen.getByRole("list", { name: "References" })).getAllByRole("link")
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["https://danceeko.com/faq", "https://danceeko.com/#lineup"])
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank")
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"))
    }
    expect(screen.getByRole("link", { name: /Festival FAQs/ })).toBeInTheDocument()
  })

  it("leaves out what isn't there instead of filling it in", async () => {
    render(<EventResultDetails event={{ ...eventExample, venue: "Eko Hotel", details: { summary: "Just a summary." } }} />)
    await open()
    expect(screen.getByText("Just a summary.")).toBeInTheDocument()
    expect(screen.queryByText("Eko Hotel")).not.toBeInTheDocument()
    expect(screen.queryByText("Valid government ID required")).not.toBeInTheDocument()
    expect(screen.queryByRole("list", { name: "References" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Announced lineup/ })).not.toBeInTheDocument()
  })

  it("renders nothing without details", () => {
    const { container } = render(<EventResultDetails event={{ ...eventExample, details: undefined }} />)
    expect(container).toBeEmptyDOMElement()
  })
})
