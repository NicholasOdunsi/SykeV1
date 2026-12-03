import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { HomeMenu } from "./home-menu"

function stubWidth(wide: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: wide && query.includes("min-width"),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

function setup() {
  const onNewChat = vi.fn()
  const onSelectChat = vi.fn()
  render(
    <HomeMenu
      chats={[{ id: 1, title: "Plan my weekend for me", working: false }]}
      activeChatId={1}
      onNewChat={onNewChat}
      onSelectChat={onSelectChat}
    />,
  )
  return { onNewChat, onSelectChat }
}

async function open() {
  await userEvent.click(screen.getByRole("button", { name: "Menu" }))
  return screen.findByRole("dialog")
}

describe("HomeMenu", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("opens as a dropdown on a phone, with the theme choice inside", async () => {
    stubWidth(false)
    setup()
    const dropdown = await open()
    expect(dropdown).toHaveAttribute("data-slot", "home-menu")
    expect(screen.getByRole("button", { name: "New chat" })).toBeInTheDocument()
    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument()
  })

  it("opens as a dropdown on a wide screen, without the theme choice", async () => {
    stubWidth(true)
    setup()
    await open()
    expect(screen.getByRole("searchbox", { name: "Search chats" })).toBeInTheDocument()
    expect(screen.queryByRole("region", { name: "Plans" })).not.toBeInTheDocument()
    expect(screen.queryByRole("radiogroup", { name: "Theme" })).not.toBeInTheDocument()
  })

  it("closes once a chat is picked or a new one started", async () => {
    stubWidth(true)
    const { onNewChat, onSelectChat } = setup()
    await open()
    await userEvent.click(screen.getByRole("button", { name: "Plan my weekend for me" }))
    expect(onSelectChat).toHaveBeenCalledWith(1)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())

    await open()
    await userEvent.click(screen.getByRole("button", { name: "New chat" }))
    expect(onNewChat).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})
