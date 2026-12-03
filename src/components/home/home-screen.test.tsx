import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { isAbortError, type ChatEngine } from "@/lib/chat/engine"
import { createMockEngine } from "@/lib/chat/mock-engine"
import { HomeScreen } from "./home-screen"

const fast = createMockEngine({ thinkingMs: 0 })
const box = () => screen.getByRole("textbox", { name: "Message Syke" })

describe("HomeScreen", () => {
  it("starts with Ask Syke, a welcome line, the composer and three starters", () => {
    render(<HomeScreen engine={fast} />)
    expect(screen.getByRole("tab", { name: "Ask Syke", selected: true })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1, name: "Find your next event in Nigeria" })).toBeInTheDocument()
    expect(box()).toHaveAttribute("placeholder", "Ask Syke about events")
    expect(screen.getAllByRole("button", { name: /plan my weekend|events around me|curate events/i })).toHaveLength(3)
  })

  it("answers a typed message with the matching cards and replaces the welcome", async () => {
    render(<HomeScreen engine={fast} />)
    await userEvent.type(box(), "What's on this weekend?{Enter}")
    const log = screen.getByRole("log", { name: "Conversation" })
    expect(log).toHaveTextContent("What's on this weekend?")
    expect(await screen.findByRole("list", { name: "Events by date" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("sends a tapped starter and hides the starters", async () => {
    render(<HomeScreen engine={fast} />)
    await userEvent.click(screen.getByRole("button", { name: "Curate events with my friends" }))
    expect(screen.queryByRole("list", { name: "Suggested questions" })).not.toBeInTheDocument()
    expect(await screen.findByRole("region", { name: "Event comparison" })).toBeInTheDocument()
  })

  it("shows what Syke is doing while it works, and Stop ends it quietly", async () => {
    const slow: ChatEngine = {
      respond: (_text, { signal, onStatus }) =>
        new Promise((_resolve, reject) => {
          onStatus("Searching the web…")
          signal.addEventListener("abort", () => reject(new DOMException("stopped", "AbortError")))
        }),
    }
    render(<HomeScreen engine={slow} />)
    await userEvent.type(box(), "hello{Enter}")
    expect(await screen.findByRole("status")).toHaveTextContent("Searching the web…")
    await userEvent.click(screen.getByRole("button", { name: "Stop" }))
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument())
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument()
    // Stopping is not a failure: no error message was added.
    expect(screen.getByRole("log")).not.toHaveTextContent("Something went wrong")
  })

  it("says so when the engine fails", async () => {
    render(<HomeScreen engine={{ respond: () => Promise.reject(new Error("boom")) }} />)
    await userEvent.type(box(), "hello{Enter}")
    expect(await screen.findByText(/Something went wrong on my side/)).toBeInTheDocument()
    expect(isAbortError(new Error("boom"))).toBe(false)
  })

  it("keeps the Plans tab disabled and answers weekend prompts with event results", async () => {
    render(<HomeScreen engine={fast} />)
    const plans = screen.getByRole("tab", { name: "Plans" })
    expect(plans).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(plans)
    expect(screen.queryByRole("tabpanel", { name: "Plans" })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("tab", { name: "Ask Syke", selected: true }))
    await userEvent.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Ask Syke", selected: true })).toBeInTheDocument()
    await userEvent.type(box(), "Plan my weekend for me{Enter}")
    expect(await screen.findByRole("list", { name: "Events by date" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Save to Plans" })).not.toBeInTheDocument()
  })

  it("keeps every chat: start a new one from the menu, then go back to the first", async () => {
    render(<HomeScreen engine={fast} />)
    await userEvent.type(box(), "Plan my weekend for me{Enter}")
    expect(await screen.findByRole("list", { name: "Events by date" })).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Menu" }))
    await screen.findByRole("dialog")
    expect(screen.getByRole("button", { name: "Plan my weekend for me", current: true })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "New chat" }))
    expect(await screen.findByRole("heading", { level: 1, name: "Find your next event in Nigeria" })).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Menu" }))
    const menu = await screen.findByRole("dialog")
    await userEvent.click(within(menu).getByRole("button", { name: "Plan my weekend for me" }))
    expect(await screen.findByRole("list", { name: "Events by date" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument()
  })
})
