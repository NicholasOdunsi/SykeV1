import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { MapFrame } from "@/components/maps/map-frame"

vi.mock("@/lib/map", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/map")>()),
  MAPBOX_TOKEN: "map-preview",
}))

function renderMap() {
  render(<MapFrame
    slot="test-map"
    label="Events map"
    map={(expanded) => <div data-testid="map-canvas">{expanded ? "Full map" : "Inline map"}</div>}
    overlay={(expanded) => expanded && <p>Map events</p>}
  />)
}

describe("MapFrame", () => {
  it("keeps the same map mounted when expanding and closing with Escape", async () => {
    const user = userEvent.setup()
    renderMap()
    const surface = screen.getByTestId("map-canvas")

    await user.click(screen.getByRole("button", { name: "Expand map" }))
    expect(screen.getByRole("button", { name: "Collapse map", pressed: true })).toBeInTheDocument()
    expect(screen.getByText("Full map")).toBe(surface)
    expect(screen.getByText("Map events")).toBeInTheDocument()

    await user.keyboard("{Escape}")
    expect(screen.getByRole("button", { name: "Expand map", pressed: false })).toBeInTheDocument()
    expect(screen.getByText("Inline map")).toBe(surface)
    expect(screen.queryByText("Map events")).not.toBeInTheDocument()
  })

  it("hands an interrupted expansion back to the preview without remounting the map", async () => {
    const user = userEvent.setup()
    const animate = vi.fn(() => ({ onfinish: null as (() => void) | null, cancel: vi.fn() }))
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "animate")
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate })
    try {
      renderMap()
      const surface = screen.getByTestId("map-canvas")
      await user.click(screen.getByRole("button", { name: "Expand map" }))
      expect(screen.queryByText("Map events")).not.toBeInTheDocument()

      await user.click(screen.getByRole("button", { name: "Collapse map" }))
      expect(animate.mock.results[0]?.value.cancel).toHaveBeenCalled()
      const closing = animate.mock.results[3]?.value
      expect(closing?.onfinish).toEqual(expect.any(Function))
      act(() => { closing?.onfinish?.() })

      expect(screen.getByRole("button", { name: "Expand map", pressed: false })).toBeInTheDocument()
      expect(screen.getByText("Inline map")).toBe(surface)
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, "animate", original)
      else Reflect.deleteProperty(HTMLElement.prototype, "animate")
    }
  })
})
