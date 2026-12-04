import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { posterFallbackColors } from "@/components/events/poster-fallback"
import { NewPlanDialog } from "./new-plan-dialog"

function open(onCreate = vi.fn(), onOpenChange = vi.fn()) {
  render(<NewPlanDialog open onOpenChange={onOpenChange} onCreate={onCreate} />)
  return { onCreate, onOpenChange }
}

describe("NewPlanDialog", () => {
  it("won't create a plan until it has a name", async () => {
    open()
    const create = await screen.findByRole("button", { name: "Create plan" })
    expect(create).toBeDisabled()
    await userEvent.type(screen.getByRole("textbox", { name: "Plan name" }), "  ")
    expect(create).toBeDisabled()
    await userEvent.type(screen.getByRole("textbox", { name: "Plan name" }), "Lagos weekend")
    expect(create).toBeEnabled()
  })

  it("creates a public plan in the chosen colour, with the emails invited from the second sheet", async () => {
    const { onCreate, onOpenChange } = open()
    await userEvent.type(await screen.findByRole("textbox", { name: "Plan name" }), "  Lagos weekend ")
    await userEvent.click(screen.getByRole("radio", { name: "Teal" }))
    await userEvent.click(screen.getByRole("button", { name: /Group plan/ }))
    const field = await screen.findByRole("textbox", { name: "Email address" })
    await userEvent.type(field, "tobi@example.com")
    await userEvent.click(screen.getByRole("button", { name: "Send invite" }))
    await userEvent.type(field, "Chidi@Example.com{Enter}")
    await userEvent.click(screen.getByRole("button", { name: "Back" }))
    expect(await screen.findByText("2 invited")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Create plan" }))

    expect(onCreate).toHaveBeenCalledOnce()
    expect(onCreate.mock.calls[0][0]).toMatchObject({
      name: "Lagos weekend",
      color: posterFallbackColors[7],
      visibility: "public",
      memberCount: 3,
      eventCount: 0,
      collaborators: [{ email: "tobi@example.com" }, { email: "Chidi@Example.com" }],
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("makes the plan private from the switch", async () => {
    const { onCreate } = open()
    await userEvent.type(await screen.findByRole("textbox", { name: "Plan name" }), "Just me")
    await userEvent.click(screen.getByRole("switch", { name: "Make this plan private" }))
    await userEvent.click(screen.getByRole("button", { name: "Create plan" }))
    expect(onCreate.mock.calls[0][0]).toMatchObject({ visibility: "private" })
  })

  it("only accepts a real email, ignores one already added, and lets you take it back", async () => {
    const { onCreate } = open()
    await userEvent.type(await screen.findByRole("textbox", { name: "Plan name" }), "Crew")
    await userEvent.click(screen.getByRole("button", { name: /Group plan/ }))
    const field = await screen.findByRole("textbox", { name: "Email address" })
    await userEvent.type(field, "not-an-email{Enter}")
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address.")
    await userEvent.clear(field)
    await userEvent.type(field, "chidi@example.com{Enter}")
    await userEvent.type(field, "CHIDI@example.com{Enter}")
    expect(screen.getAllByText("chidi@example.com")).toHaveLength(1)
    await userEvent.click(screen.getByRole("button", { name: "Remove chidi@example.com" }))
    await userEvent.click(screen.getByRole("button", { name: "Done" }))
    await userEvent.click(screen.getByRole("button", { name: "Create plan" }))
    expect(onCreate.mock.calls[0][0]).toMatchObject({ memberCount: 1, collaborators: [] })
  })
})
