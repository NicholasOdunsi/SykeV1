import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { FindPlansMenu } from "./find-plans-menu"

describe("FindPlansMenu", () => {
  it("is a Find plans pill that opens a dropdown for plans by others", async () => {
    render(<FindPlansMenu />)
    await userEvent.click(screen.getByRole("button", { name: "Find plans" }))
    expect(await screen.findByRole("menuitem", { name: "Plans by others" })).toBeInTheDocument()
  })
})
