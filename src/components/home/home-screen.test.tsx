import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactElement } from "react"
import { describe, expect, it, vi } from "vitest"
import { isAbortError, type ChatEngine } from "@/lib/chat/engine"
import { createMockEngine } from "@/lib/chat/mock-engine"
import { davidoExample } from "@/lib/mocks/artists"
import { eventExample, eventGroups } from "@/lib/mocks/events"
import { AppShell } from "./app-shell"
import { HomeScreen } from "./home-screen"

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }))

/** The home screen inside the shell that owns its chats and sidebar, as the app renders it. */
const renderHome = (engine: ChatEngine, ui: ReactElement = <HomeScreen />) => render(<AppShell engine={engine}>{ui}</AppShell>)

const fast = createMockEngine({ thinkingMs: 0 })
const box = () => screen.getByRole("textbox", { name: "Message Syke" })

describe("HomeScreen", () => {
  it("starts with Ask Syke, a welcome line, the composer and three starters", () => {
    renderHome(fast)
    expect(screen.getByRole("tab", { name: "Ask Syke", selected: true })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1, name: "Find your next event in Nigeria" })).toBeInTheDocument()
    expect(box()).toHaveAttribute("placeholder", "Ask Syke about events")
    expect(screen.getAllByRole("button", { name: /plan my weekend|events around me|curate events/i })).toHaveLength(3)
  })

  it("answers a typed message with the matching cards and replaces the welcome", async () => {
    renderHome(fast)
    await userEvent.type(box(), "What's on this weekend?{Enter}")
    const log = screen.getByRole("log", { name: "Conversation" })
    expect(log).toHaveTextContent("What's on this weekend?")
    expect(await screen.findByRole("list", { name: "Events by date" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument()
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("sends a tapped starter and hides the starters", async () => {
    renderHome(fast)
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
    renderHome(slow)
    await userEvent.type(box(), "hello{Enter}")
    expect(await screen.findByRole("status")).toHaveTextContent("Searching the web…")
    await userEvent.click(screen.getByRole("button", { name: "Stop" }))
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument())
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument()
    // Stopping is not a failure: no error message was added.
    expect(screen.getByRole("log")).not.toHaveTextContent("Something went wrong")
  })

  it("says so when the engine fails", async () => {
    renderHome({ respond: () => Promise.reject(new Error("boom")) })
    await userEvent.type(box(), "hello{Enter}")
    expect(await screen.findByText(/Something went wrong on my side/)).toBeInTheDocument()
    expect(isAbortError(new Error("boom"))).toBe(false)
  })

  it("opens the Plans tab with your plans, and answers weekend prompts with a plan card", async () => {
    renderHome(fast)
    const plans = screen.getByRole("tab", { name: "Plans" })
    expect(plans).not.toHaveAttribute("aria-disabled", "true")
    await userEvent.click(plans)
    expect(await screen.findByRole("region", { name: "My plans" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Explore curated plans" })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("tab", { name: "Ask Syke" }))
    await userEvent.type(box(), "Plan my weekend for me{Enter}")
    expect(await screen.findByRole("button", { name: "Open Weekend in Lagos" })).toBeInTheDocument()
  })

  it("adds a chat event to the chosen plan and opens the updated plan from the composer", async () => {
    const user = userEvent.setup()
    renderHome(fast)
    await user.type(box(), "What's on this weekend?{Enter}")

    const add = await screen.findByRole("button", { name: "Add Dance Èkó 2026 to a plan" })
    await user.click(add)
    const getPicker = async () => within(await screen.findByRole("dialog", { name: "Add to plan" }))
    const picker = await getPicker()
    expect(picker.getAllByRole("button")[1]).toHaveAccessibleName("Create new plan")
    expect(picker.getByRole("button", { name: /Detty December crew.*Already added/ })).toBeDisabled()
    await user.click(picker.getByRole("button", { name: /NYE 2026.*1 event/ }))

    expect(await screen.findByRole("button", { name: "View NYE 2026, 2 events" })).toBeVisible()
    const heart = screen.getByRole("button", { name: "Add House Arrest to NYE 2026" })
    await user.click(heart)
    expect(screen.queryByRole("dialog", { name: "Add to plan" })).not.toBeInTheDocument()
    expect(heart).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "View NYE 2026, 3 events" })).toBeVisible()
    await user.click(heart)
    expect(heart).toHaveAttribute("aria-pressed", "false")
    await user.click(screen.getByRole("button", { name: "View NYE 2026, 2 events" }))

    const plan = within(await screen.findByRole("dialog", { name: "NYE 2026" }))
    expect(plan.getByText("Dance Èkó 2026")).toBeVisible()
    expect(plan.queryByText("House Arrest")).not.toBeInTheDocument()
    expect(plan.getByText("Greater Lagos Countdown")).toBeVisible()
  })

  it("creates a plan from the first save and uses its full name in the pill label", async () => {
    const user = userEvent.setup()
    const name = "Lagos December weekend with the whole crew and their friends"
    renderHome(fast, <HomeScreen plans={[]} />)
    await user.type(box(), "What's on this weekend?{Enter}")
    await user.click(await screen.findByRole("button", { name: "Add Dance Èkó 2026 to a plan" }))
    await user.click(within(await screen.findByRole("dialog", { name: "Add to plan" })).getByRole("button", { name: "Create new plan" }))
    const field = await screen.findByRole("textbox", { name: "Plan name" })
    await user.type(field, `${name}{Enter}`)
    const pill = await screen.findByRole("button", { name: `View ${name}, 1 event` })
    expect(pill).toHaveAttribute("title", name)
    expect(screen.queryByRole("dialog", { name: "Add to plan" })).not.toBeInTheDocument()
  })

  it("switches the chat destination without moving events between plans", async () => {
    const user = userEvent.setup()
    renderHome(fast)
    await user.type(box(), "What's on this weekend?{Enter}")
    await user.click(await screen.findByRole("button", { name: "Add Dance Èkó 2026 to a plan" }))
    const addToPlan = within(await screen.findByRole("dialog", { name: "Add to plan" }))
    await user.click(addToPlan.getByRole("button", { name: /NYE 2026.*1 event/ }))

    await user.click(await screen.findByRole("button", { name: "Change plan" }))
    const switcher = within(await screen.findByRole("dialog", { name: "Change plan" }))
    expect(switcher.getByRole("button", { name: /NYE 2026.*Current plan/ })).toBeDisabled()
    await user.click(switcher.getByRole("button", { name: /Lagos weekend.*3 events/ }))
    await user.click(screen.getByRole("button", { name: "Add Èkó Groove to Lagos weekend" }))
    expect(screen.getByRole("button", { name: "View Lagos weekend, 4 events" })).toBeVisible()

    await user.click(screen.getByRole("button", { name: "Change plan" }))
    const switchBack = within(await screen.findByRole("dialog", { name: "Change plan" }))
    await user.click(switchBack.getByRole("button", { name: /NYE 2026.*2 events/ }))
    await user.click(screen.getByRole("button", { name: "View NYE 2026, 2 events" }))
    const original = within(await screen.findByRole("dialog", { name: "NYE 2026" }))
    expect(original.getByText("Dance Èkó 2026")).toBeVisible()
    expect(original.queryByText("Èkó Groove")).not.toBeInTheDocument()
  })

  it("shares saves across single-event, list, and artist cards", async () => {
    const user = userEvent.setup()
    const engine: ChatEngine = {
      respond: async () => [
        { type: "event", event: eventExample },
        { type: "event-list", groups: eventGroups },
        { type: "artist", artist: davidoExample },
      ],
    }
    renderHome(engine)
    await user.type(box(), "Show me events{Enter}")

    const single = within(await screen.findByRole("article", { name: "Dance Èkó 2026" }))
    await user.click(single.getByRole("button", { name: "Add Dance Èkó 2026 to a plan" }))
    const picker = within(await screen.findByRole("dialog", { name: "Add to plan" }))
    await user.click(picker.getByRole("button", { name: /NYE 2026.*1 event/ }))

    const list = within(screen.getByRole("list", { name: "Events by date" }))
    expect(list.getByRole("button", { name: "Add Dance Èkó 2026 to NYE 2026" })).toHaveAttribute("aria-pressed", "true")
    const artist = within(screen.getByRole("article", { name: "Davido" }))
    await user.click(artist.getByRole("button", { name: /Add Davido: ORIADÉ The Residency on December 17, 2026 to NYE 2026/ }))

    await user.click(screen.getByRole("button", { name: "View NYE 2026, 3 events" }))
    const plan = within(await screen.findByRole("dialog", { name: "NYE 2026" }))
    expect(plan.getByText("Dec 17, 2026")).toBeVisible()
    expect(plan.getByText("Davido: ORIADÉ The Residency")).toBeVisible()
  })

  it("keeps every chat: start a new one from the sidebar, then go back to the first", async () => {
    renderHome(fast)
    await userEvent.type(box(), "Plan my weekend for me{Enter}")
    expect(await screen.findByRole("button", { name: "Open Weekend in Lagos" })).toBeInTheDocument()

    // Phone width in tests, so the sidebar slides over as a dialog; the docked one is only shown from lg up.
    await userEvent.click(screen.getByRole("button", { name: "Open sidebar" }))
    let sidebar = within(await screen.findByRole("dialog", { name: "Sidebar" }))
    expect(sidebar.getByRole("button", { name: "Plan my weekend for me", current: true })).toBeInTheDocument()
    await userEvent.click(sidebar.getByRole("button", { name: "New chat" }))
    expect(await screen.findByRole("heading", { level: 1, name: "Find your next event in Nigeria" })).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Open sidebar" }))
    sidebar = within(await screen.findByRole("dialog", { name: "Sidebar" }))
    await userEvent.click(sidebar.getByRole("button", { name: "Plan my weekend for me" }))
    expect(await screen.findByRole("button", { name: "Open Weekend in Lagos" })).toBeInTheDocument()
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument()
  })
})
