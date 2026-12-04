import { describe, expect, it } from "vitest"
import { discoverPlanExamples, planExamples } from "@/lib/mocks/plans"
import { searchPlans } from "./plan-lookup"

describe("searchPlans", () => {
  const all = [...planExamples, ...discoverPlanExamples]

  it("finds a plan from the start of its words, while still typing", () => {
    expect(searchPlans("det dec", all).map((plan) => plan.name)).toContain("Detty December crew")
  })

  it("finds a plan by its curator or by an event inside it", () => {
    expect(searchPlans("zainab", all).length).toBeGreaterThan(0)
    expect(searchPlans("house arrest", all).length).toBeGreaterThan(1)
  })

  it("needs every word to match, ignores case and accents, and finds nothing for nothing", () => {
    expect(searchPlans("DANCE ÈKÓ nonsense", all)).toEqual([])
    expect(searchPlans("ekó", all).length).toBeGreaterThan(0)
    expect(searchPlans("   ", all)).toEqual([])
  })
})
