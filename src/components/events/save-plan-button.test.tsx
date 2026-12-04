import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { SavePlanButton } from "./save-plan-button"

describe("SavePlanButton", () => {
  it("saves the plan when tapped", async () => {
    const onSave = vi.fn()
    render(<SavePlanButton saved={false} onSave={onSave} />)
    await userEvent.click(screen.getByRole("button", { name: "Save plan" }))
    expect(onSave).toHaveBeenCalledOnce()
  })

  it("says it's saved and stops taking taps once it is", () => {
    render(<SavePlanButton saved onSave={() => {}} />)
    expect(screen.getByRole("button", { name: "Plan saved" })).toBeDisabled()
  })
})
