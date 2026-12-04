import { describe, expect, it } from "vitest"
import { findPlanByCode, formatJoinCode, generateJoinCode, JOIN_CODE_PATTERN, looksLikeJoinCode, normalizeJoinCode } from "./plan-code"

describe("join codes", () => {
  it("makes 8-character codes without look-alike letters, and a different one each time", () => {
    const codes = new Set(Array.from({ length: 50 }, generateJoinCode))
    expect(codes.size).toBe(50)
    for (const code of codes) expect(code).toMatch(JOIN_CODE_PATTERN)
  })

  it("reads a code however it was typed", () => {
    expect(normalizeJoinCode(" k7mq-4xwd ")).toBe("K7MQ4XWD")
    expect(looksLikeJoinCode("k7mq 4xwd")).toBe(true)
    expect(looksLikeJoinCode("K7MQ4XW")).toBe(false)
    expect(looksLikeJoinCode("K7MQ4XW0")).toBe(false)
    expect(looksLikeJoinCode("detty dec")).toBe(true) // eight letters can be a code or two words; the search tells them apart
    expect(looksLikeJoinCode("det dec")).toBe(false)
  })

  it("shows a code in two groups of four", () => {
    expect(formatJoinCode("K7MQ4XWD")).toBe("K7MQ 4XWD")
  })

  it("finds the plan a code opens", () => {
    const plans = [{ joinCode: "K7MQ4XWD", id: "a" }, { joinCode: "R3NH8TZP", id: "b" }]
    expect(findPlanByCode("r3nh 8tzp", plans)?.id).toBe("b")
    expect(findPlanByCode("AAAAAAAA", plans)).toBeUndefined()
  })
})
