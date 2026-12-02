import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Button, buttonVariants } from "./button"

describe("Button sizes", () => {
  it.each([
    ["lg", "h-12", "px-6", "text-body-lg-bold"],
    ["default", "h-10", "px-5", "text-body-bold"],
    ["sm", "h-8", "px-4", "text-body-bold"],
  ] as const)("%s uses %s, %s and %s", (size, height, padding, type) => {
    const cls = buttonVariants({ size })
    expect(cls).toContain(height)
    expect(cls).toContain(padding)
    expect(cls).toContain(type)
  })

  it.each([
    ["icon-lg", "size-12"],
    ["icon", "size-10"],
    ["icon-sm", "size-8"],
  ] as const)("%s is a %s square", (size, square) => {
    expect(buttonVariants({ size })).toContain(square)
  })

  it("defaults to the 40px primary button", () => {
    render(<Button>Get tickets</Button>)
    const btn = screen.getByRole("button", { name: "Get tickets" })
    expect(btn.className).toContain("h-10")
    expect(btn.className).toContain("bg-primary")
    expect(btn.className).toContain("rounded-lg")
  })

  it("passes disabled through", () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled()
  })

  describe('motion (animate skill)', () => {
    const cls = buttonVariants()

    it('presses with a 0.97 scale and drops it for reduced motion', () => {
      expect(cls).toContain('active:not-aria-[haspopup]:scale-[0.97]')
      expect(cls).toContain('motion-reduce:active:scale-100')
    })

    it('transitions named properties, never all', () => {
      expect(cls).toContain('transition-press')
      expect(cls).not.toContain('transition-all')
    })
  })
})
