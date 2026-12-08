import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { SubmitEvent } from "./submit-event"

const csv = (body: string) => new File([body], "december.csv", { type: "text/csv" })
const json = (body: string) => new File([body], "event.json", { type: "application/json" })

const submitButton = () => screen.getByRole("button", { name: "Submit event" })

async function setup() {
  const user = userEvent.setup()
  render(<SubmitEvent />)
  return user
}

describe("SubmitEvent", () => {
  it("starts empty with Submit disabled", async () => {
    await setup()
    expect(screen.getByText("Drop images or choose files")).toBeInTheDocument()
    expect(submitButton()).toBeDisabled()
  })

  it("adds pasted text as a row and enables Submit", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "Text" }))
    const add = screen.getByRole("button", { name: "Add text" })
    expect(add).toBeDisabled()
    await user.type(screen.getByRole("textbox", { name: "Event text" }), "Gates open 3pm")
    await user.click(add)
    expect(screen.getByRole("tab", { name: /Text/ })).toHaveTextContent("1")
    expect(screen.getByRole("button", { name: "Remove Gates open 3pm" })).toBeInTheDocument()
    expect(submitButton()).toBeEnabled()
  })

  it("only accepts a real link", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "Link" }))
    const add = screen.getByRole("button", { name: "Add link" })
    await user.type(screen.getByRole("textbox", { name: "Event link" }), "dottix.com/eko")
    expect(add).toBeDisabled()
    await user.type(screen.getByRole("textbox", { name: "Event link" }), "{Control>}a{/Control}https://dottix.com/eko")
    await user.click(add)
    expect(screen.getByRole("button", { name: "Remove https://dottix.com/eko" })).toBeInTheDocument()
  })

  it("submits even when sources disagree, thanks you, and closes to a fresh form", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "CSV" }))
    await user.upload(screen.getByLabelText("Choose a CSV"), csv("Title,Price\nEko Groove,20000"))
    await user.click(screen.getByRole("tab", { name: "JSON" }))
    await user.upload(screen.getByLabelText("Choose JSON"), json('{"title":"Eko Groove","price":"25000"}'))
    await screen.findByRole("button", { name: "Remove event.json" })

    await user.click(submitButton())
    const thanks = await screen.findByRole("dialog", { name: "Thank you for submitting" })
    expect(thanks).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Close" }))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.getByText("Drop images or choose files")).toBeInTheDocument()
    expect(submitButton()).toBeDisabled()
  })

  it("says so when a file has no event details", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "JSON" }))
    await user.upload(screen.getByLabelText("Choose JSON"), json('{"colour":"red"}'))
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't find event details in event.json.")
  })

  it("removes an item and disables Submit again", async () => {
    const user = await setup()
    await user.click(screen.getByRole("tab", { name: "CSV" }))
    await user.upload(screen.getByLabelText("Choose a CSV"), csv("Title\nEko Groove"))
    await user.click(await screen.findByRole("button", { name: "Remove december.csv" }))
    expect(screen.getByText("Drop a CSV or choose a file")).toBeInTheDocument()
    expect(submitButton()).toBeDisabled()
  })
})
