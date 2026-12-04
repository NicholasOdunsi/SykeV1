import { describe, expect, it, vi } from "vitest"
import { planExamples } from "@/lib/mocks/plans"
import { isAbortError } from "./engine"
import { createMockEngine } from "./mock-engine"
import { pickScenario, scenarios } from "./scenarios"

const signal = () => new AbortController().signal

describe("pickScenario", () => {
  it.each([
    ["Plan my weekend for me", "weekend-plan"],
    ["Generate a plan for me for this weekend", "weekend-plan"],
    ["What's on this weekend?", "list"],
    ["See events around me", "map"],
    ["Curate events with my friends", "comparison"],
    ["compare Dance Èkó and Èkó Groove", "comparison"],
    ["Who’s performing at Dance Èkó 2026?", "lineup"],
    ["What’s the line-up for Dance Èkó this December?", "lineup"],
    ["Where can I verify the Dance Èkó lineup and entry rules?", "sources"],
    ["What are the sources for those ticket prices?", "sources"],
    ["Tell me about Dance Èkó 2026.", "fallback"],
    ["Show me Davido's concerts", "artist"],
    ["How much are tickets for Wizkid?", "tickets"],
    ["Asake ticket prices", "tickets-asake"],
    ["How do I get to Orange Island?", "directions"],
    ["Get me a Bolt", "directions"],
    ["What's on in December?", "calendar"],
    ["something completely different", "fallback"],
  ])("%s → %s", (message, id) => {
    expect(pickScenario(message).id).toBe(id)
  })

  it("has a fallback that matches anything, and every scenario has status lines and parts", () => {
    expect(scenarios[scenarios.length - 1].match.test("")).toBe(true)
    for (const { statuses, parts } of scenarios) {
      expect(statuses.length).toBeGreaterThan(0)
      expect(parts.length).toBeGreaterThan(0)
    }
  })
})

describe("mock engine", () => {
  it.each([
    ["Who’s performing at Dance Èkó 2026?", "lineup"],
    ["Where can I verify the Dance Èkó lineup and entry rules?", "sources"],
  ])("replies to %s with only the requested result", async (message, expected) => {
    const parts = await createMockEngine({ thinkingMs: 0 }).respond(message, { signal: signal(), onStatus: vi.fn() })
    expect(parts.map((part) => part.type)).toEqual([expected])
  })

  it("looks up saved plans and reports when a search has no matches", async () => {
    const hooks = { signal: signal(), onStatus: vi.fn() }
    const engine = createMockEngine({ thinkingMs: 0 })
    const context = { type: "plans", saved: planExamples } as const
    const saved = await engine.respond("Show my saved weekend plans", hooks, context)
    expect(saved).toContainEqual({ type: "plan", plan: planExamples[1] })
    expect(saved.filter((part) => part.type === "plan")).toHaveLength(1)
    const empty = await engine.respond("Find a jazz plan in Abuja", hooks, context)
    expect(empty).toEqual([{ type: "text", text: "I couldn't find a matching plan." }])
  })

  it("reports each status line in order, then returns the parts", async () => {
    const onStatus = vi.fn()
    const parts = await createMockEngine({ thinkingMs: 0 }).respond("Plan my weekend for me", { signal: signal(), onStatus })
    expect(onStatus.mock.calls.map(([status]) => status)).toEqual(pickScenario("Plan my weekend for me").statuses)
    expect(parts.map((part) => part.type)).toEqual(["text", "plan"])
  })

  it("rejects with an abort error when stopped part way", async () => {
    const controller = new AbortController()
    const reply = createMockEngine({ thinkingMs: 3000 }).respond("hello", { signal: controller.signal, onStatus: () => controller.abort() })
    await expect(reply).rejects.toSatisfy(isAbortError)
  })

  it("does not start when already stopped", async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(createMockEngine({ thinkingMs: 0 }).respond("hello", { signal: controller.signal, onStatus: () => {} })).rejects.toSatisfy(isAbortError)
  })
})
