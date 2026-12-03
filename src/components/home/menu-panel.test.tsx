import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { MenuPanel, type MenuChat } from "./menu-panel"

const chats: readonly MenuChat[] = [
  { id: 2, title: "Asake tickets", working: true },
  { id: 1, title: "Plan my weekend for me", working: false },
]

function setup(props: Partial<Parameters<typeof MenuPanel>[0]> = {}) {
  const onNewChat = vi.fn()
  const onSelectChat = vi.fn()
  render(<MenuPanel chats={chats} activeChatId={1} onNewChat={onNewChat} onSelectChat={onSelectChat} {...props} />)
  return { onNewChat, onSelectChat }
}

describe("MenuPanel", () => {
  it("lists chat history without a Plans section", () => {
    setup()
    expect(screen.queryByRole("region", { name: "Plans" })).not.toBeInTheDocument()
    const list = within(screen.getByRole("region", { name: "Chats" }))
    expect(list.getAllByRole("button").map((button) => button.textContent)).toEqual(["Asake ticketsWorking", "Plan my weekend for me"])
  })

  it("marks the open chat, and the one Syke is still working on", () => {
    setup()
    expect(screen.getByRole("button", { name: "Plan my weekend for me" })).toHaveAttribute("aria-current", "true")
    expect(screen.getByRole("button", { name: /Asake tickets/ })).toHaveTextContent("Working")
  })

  it("starts a new chat and opens an earlier one", async () => {
    const { onNewChat, onSelectChat } = setup()
    await userEvent.click(screen.getByRole("button", { name: "New chat" }))
    expect(onNewChat).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole("button", { name: /Asake tickets/ }))
    expect(onSelectChat).toHaveBeenCalledWith(2)
  })

  it("searches chat history by title", async () => {
    setup()
    await userEvent.type(screen.getByRole("searchbox", { name: "Search chats" }), "asake")
    expect(screen.getByRole("button", { name: /Asake tickets/ })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Plan my weekend for me" })).not.toBeInTheDocument()
  })

  it("says when nothing matches", async () => {
    setup()
    await userEvent.type(screen.getByRole("searchbox"), "zzz")
    expect(screen.getByText("Nothing matches “zzz”.")).toBeInTheDocument()
  })

  it("says where chats will show up when there are none", () => {
    setup({ chats: [] })
    expect(screen.getByText("Your chats will show up here.")).toBeInTheDocument()
  })

  it("only has the theme choice when asked", () => {
    const { unmount } = render(<MenuPanel chats={chats} activeChatId={1} onNewChat={() => {}} onSelectChat={() => {}} />)
    expect(screen.queryByRole("radiogroup", { name: "Theme" })).not.toBeInTheDocument()
    unmount()
    render(<MenuPanel chats={chats} activeChatId={1} onNewChat={() => {}} onSelectChat={() => {}} appearance />)
    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument()
  })
})
