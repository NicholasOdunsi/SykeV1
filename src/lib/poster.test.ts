import { describe, expect, it } from "vitest"
import { posterObjectPosition } from "./poster"

describe("poster crops", () => {
  it("anchors a banner on the right, where its words are, and a portrait near the top", () => {
    expect(posterObjectPosition(3)).toBe("72% 50%")
    expect(posterObjectPosition(0.8)).toBe("50% 38%")
    expect(posterObjectPosition()).toBe("50% 38%")
  })
})
