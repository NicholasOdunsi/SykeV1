import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { SubmitEvent } from "./submit-event"

const csv = (body: string) => new File([body], "december.csv", { type: "text/csv" })
const json = (body: string) => new File([body], "event.json", { type: "application/json" })

/** The desktop summary; the phone sheet isn't open, so there is only one. */
const summary = () => within(screen.getByRole("complementary", { name: "Your event so far", hidden: true }))

async function setup() {
  const user = userEvent.setup()
  render(<SubmitEvent />)
  return user
}

describe("SubmitEvent", () => {
  it("starts empty with Submit disabled", async () => {
    await setup()
    expect(screen.getByText("Drop images or choose files")).toBeInTheDocument()
    expect(summary().getByRole("button", { name: "Submit event" })).toBeDisabled()
    expect(summary().getByText("Add at least one format")).toBeInTheDocument()
  })

  it("adds pasted text as a row and fills the details", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "Text" }))
    const add = screen.getByRole("button", { name: "Add text" })
    expect(add).toBeDisabled()
    await user.type(screen.getByRole("textbox", { name: "Event text" }), "Gates open 3pm")
    await user.click(add)
    expect(screen.getByRole("tab", { name: /Text/ })).toHaveTextContent("1")
    expect(screen.getByRole("button", { name: "Remove Gates open 3pm" })).toBeInTheDocument()
    expect(summary().getByText("Gates open 3pm")).toBeInTheDocument()
    expect(summary().getByRole("button", { name: "Submit event" })).toBeEnabled()
  })

  it("only accepts a real link", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "Link" }))
    const add = screen.getByRole("button", { name: "Add link" })
    await user.type(screen.getByRole("textbox", { name: "Event link" }), "dottix.com/eko")
    expect(add).toBeDisabled()
    await user.type(screen.getByRole("textbox", { name: "Event link" }), "{Control>}a{/Control}https://dottix.com/eko")
    await user.click(add)
    expect(summary().getByText("https://dottix.com/eko")).toBeInTheDocument()
  })

  it("makes you pick when a CSV and JSON disagree, then lets you submit", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "CSV" }))
    await user.upload(screen.getByLabelText("Choose a CSV"), csv("Title,Price\nEko Groove,20000"))
    await user.click(screen.getByRole("tab", { name: "JSON" }))
    await user.upload(screen.getByLabelText("Choose JSON"), json('{"title":"Eko Groove","price":"25000"}'))

    expect(await summary().findByText("Resolve 1 conflict to submit")).toBeInTheDocument()
    expect(summary().getByRole("button", { name: "Submit event" })).toBeDisabled()

    await user.click(summary().getByRole("radio", { name: /25000/ }))
    expect(summary().getByText("You chose this")).toBeInTheDocument()
    await user.click(summary().getByRole("button", { name: "Submit event" }))
    expect(await screen.findByText("Drop images or choose files")).toBeInTheDocument()
  })

  it("says so when a file has no event details", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "JSON" }))
    await user.upload(screen.getByLabelText("Choose JSON"), json('{"colour":"red"}'))
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't find event details in event.json.")
  })

  it("removes an item and brings the conflict back or clears it", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "CSV" }))
    await user.upload(screen.getByLabelText("Choose a CSV"), csv("Title\nEko Groove"))
    await user.click(await screen.findByRole("button", { name: "Remove december.csv" }))
    expect(screen.getByText("Drop a CSV or choose a file")).toBeInTheDocument()
    expect(summary().getByText("Nothing yet")).toBeInTheDocument()
  })
})
