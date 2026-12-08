import { describe, expect, it } from "vitest"
import { GRID, glyphForStatus, glyphs, morphLevels, shimmer } from "@/lib/thinking-glyphs"

describe("thinking glyphs", () => {
  it("are all full 9×9 grids of lit and unlit dots", () => {
    for (const levels of Object.values(glyphs)) {
      expect(levels).toHaveLength(GRID * GRID)
      expect(levels.every((level) => level === 0 || level === 1)).toBe(true)
    }
  })

  it.each([
    ["Checking what's on this weekend…", "calendar"],
    ["Searching Jetron and DOT Tix…", "ticket"],
    ["Checking what each tier costs…", "ticket"],
    ["Checking the announced lineup…", "music"],
    ["Checking how busy the roads are…", "car"],
    ["Pinning them on the map…", "pin"],
    ["Gathering a few options for the group…", "people"],
    ["Finding the original sources…", "page"],
    ["Curating the good ones…", "list"],
    ["Searching the web…", "search"],
    ["Thinking…", "sparkle"],
  ])("picks a picture for “%s”", (status, glyph) => {
    expect(glyphForStatus(status)).toBe(glyph)
  })

  it("starts at the old picture and ends at the new one", () => {
    const { calendar, ticket } = glyphs
    expect(morphLevels(calendar, ticket, 0)).toEqual(calendar)
    expect(morphLevels(calendar, ticket, 5)).toEqual(ticket)
    const halfway = morphLevels(calendar, ticket, 0.3)
    expect(halfway.some((level, i) => level !== calendar[i] && level !== ticket[i])).toBe(true)
  })

  it("keeps lit dots between half and full brightness", () => {
    for (let t = 0; t < 4; t += 0.37) {
      for (let i = 0; i < GRID * GRID; i += 7) {
        const level = shimmer(i, t)
        expect(level).toBeGreaterThanOrEqual(0.55)
        expect(level).toBeLessThanOrEqual(1)
      }
    }
  })
})
