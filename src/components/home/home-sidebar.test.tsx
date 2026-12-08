import { useState } from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { HomeSidebar } from "./home-sidebar"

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

function Harness({ onNewChat, onSelectChat }: { onNewChat: () => void; onSelectChat: (id: number) => void }) {
  const [open, setOpen] = useState(true)
  return (
    <HomeSidebar
      chats={[{ id: 1, title: "Plan my weekend for me", working: false }]}
      activeChatId={1}
      onNewChat={onNewChat}
      onSelectChat={onSelectChat}
      open={open}
      onOpenChange={setOpen}
    />
  )
}

function setup() {
  const onNewChat = vi.fn()
  const onSelectChat = vi.fn()
  render(<Harness onNewChat={onNewChat} onSelectChat={onSelectChat} />)
  return { onNewChat, onSelectChat }
}

describe("HomeSidebar", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("is docked open on a wide screen, folds away and comes back", async () => {
    stubWidth(true)
    setup()
    const sidebar = screen.getByRole("complementary", { name: "Sidebar" })
    expect(sidebar).not.toHaveAttribute("inert")
    await userEvent.click(screen.getByRole("button", { name: "Close sidebar" }))
    expect(sidebar).toHaveAttribute("inert")
    await userEvent.click(screen.getByRole("button", { name: "Open sidebar" }))
    expect(sidebar).not.toHaveAttribute("inert")
  })

  it("stays open on a wide screen after a pick", async () => {
    stubWidth(true)
    const { onSelectChat } = setup()
    const sidebar = within(screen.getByRole("complementary", { name: "Sidebar" }))
    await userEvent.click(sidebar.getByRole("button", { name: "Plan my weekend for me" }))
    expect(onSelectChat).toHaveBeenCalledWith(1)
    expect(screen.getByRole("complementary", { name: "Sidebar" })).not.toHaveAttribute("inert")
  })

  it("slides over the page on a phone and closes after a pick", async () => {
    stubWidth(false)
    const { onNewChat } = setup()
    await userEvent.click(screen.getByRole("button", { name: "Open sidebar" }))
    const sheet = await screen.findByRole("dialog", { name: "Sidebar" })
    expect(sheet).toHaveAttribute("data-slot", "home-sidebar")
    expect(within(sheet).getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument()
    await userEvent.click(within(sheet).getByRole("button", { name: "New chat" }))
    expect(onNewChat).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })
})
