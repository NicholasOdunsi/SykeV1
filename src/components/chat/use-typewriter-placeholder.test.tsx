import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Composer } from "./composer"
import { HOLD_MS } from "./use-typewriter-placeholder"

const field = () => screen.getByRole("textbox", { name: "Message Syke" })
const placeholder = () => field().getAttribute("placeholder")

/** Advance fake time in small steps so React re-renders (and re-schedules the next timer) between them. */
function tick(ms: number) {
  for (let t = 0; t < ms; t += 5) act(() => void vi.advanceTimersByTime(5))
}

/** Advance until the placeholder satisfies `done`, or fail after `limit` ms. */
function until(done: (p: string | null) => boolean, limit = 8000) {
  for (let t = 0; t < limit; t += 5) {
    if (done(placeholder())) return
    tick(5)
  }
  throw new Error(`placeholder never matched, last value: ${JSON.stringify(placeholder())}`)
}

describe("placeholder typewriter", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it("starts on the first line, fully written", () => {
    render(<Composer onSend={() => {}} placeholders={["ab", "cd"]} />)
    expect(placeholder()).toBe("ab")
  })

  it("holds the line, erases it, then types the next one", () => {
    render(<Composer onSend={() => {}} placeholders={["ab", "cd"]} />)
    tick(HOLD_MS - 10)
    expect(placeholder()).toBe("ab")
    until((p) => p === "a")
    until((p) => p === "")
    until((p) => p === "c")
    until((p) => p === "cd")
    // and it goes round again
    until((p) => p === "")
    until((p) => p === "a")
  })

  it("stops on focus and shows the whole current line", () => {
    render(<Composer onSend={() => {}} placeholders={["ab", "cd"]} />)
    until((p) => p === "a")
    fireEvent.focus(field())
    expect(placeholder()).toBe("ab")
    tick(HOLD_MS * 3)
    expect(placeholder()).toBe("ab")
  })

  it("stays still while there is text in the field", () => {
    render(<Composer onSend={() => {}} placeholders={["ab", "cd"]} />)
    fireEvent.change(field(), { target: { value: "x" } })
    tick(HOLD_MS * 3)
    expect(placeholder()).toBe("ab")
  })

  it("resumes after blur by holding the line, then carrying on", () => {
    render(<Composer onSend={() => {}} placeholders={["ab", "cd"]} />)
    fireEvent.focus(field())
    fireEvent.blur(field())
    expect(placeholder()).toBe("ab")
    until((p) => p === "a")
  })

  it("does not animate under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    render(<Composer onSend={() => {}} placeholders={["ab", "cd"]} />)
    tick(HOLD_MS * 3)
    expect(placeholder()).toBe("ab")
  })

  it("does not animate a fixed placeholder", () => {
    render(<Composer onSend={() => {}} placeholder="Ask me anything" />)
    tick(HOLD_MS * 3)
    expect(placeholder()).toBe("Ask me anything")
  })

  it("has five default lines, each short enough for a phone", async () => {
    const { DEFAULT_PLACEHOLDERS } = await import("./composer")
    expect(DEFAULT_PLACEHOLDERS).toHaveLength(5)
    for (const line of DEFAULT_PLACEHOLDERS) expect(line.length).toBeLessThanOrEqual(40)
  })
})
