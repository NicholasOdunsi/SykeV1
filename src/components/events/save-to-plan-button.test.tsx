import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { SaveToPlanButton } from "./save-to-plan-button"

describe("SaveToPlanButton", () => {
  it("names the event and toggles on its own", async () => {
    render(<SaveToPlanButton label="Dance Èkó 2026" />)
    const button = screen.getByRole("button", { name: "Save Dance Èkó 2026 to plan" })
    expect(button).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(button)
    expect(button).toHaveAttribute("aria-pressed", "true")
  })

  it("follows `saved` when controlled and reports the change", async () => {
    const onSavedChange = vi.fn()
    render(<SaveToPlanButton label="Èkó Groove" saved onSavedChange={onSavedChange} />)
    const button = screen.getByRole("button")
    await userEvent.click(button)
    expect(onSavedChange).toHaveBeenCalledWith(false)
    // The parent didn't change `saved`, so the button still shows saved.
    expect(button).toHaveAttribute("aria-pressed", "true")
  })
})
