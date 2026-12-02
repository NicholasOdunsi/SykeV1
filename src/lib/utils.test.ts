import { describe, expect, it } from "vitest"
import { cn } from "./utils"

describe("cn", () => {
  it("keeps a type-scale class and a text color together", () => {
    expect(cn("bg-primary text-primary-foreground", "text-body-bold")).toBe(
      "bg-primary text-primary-foreground text-body-bold",
    )
  })

  it("still lets a later color override an earlier one", () => {
    expect(cn("text-g500", "text-g900")).toBe("text-g900")
  })

  it("still lets a later type-scale class override an earlier one", () => {
    expect(cn("text-body", "text-title-screen")).toBe("text-title-screen")
  })
})
