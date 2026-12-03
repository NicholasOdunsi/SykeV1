import { act, renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ChatEngine } from "@/lib/chat/engine"
import { createMockEngine } from "@/lib/chat/mock-engine"
import { useChats } from "./use-chats"

const fast = createMockEngine({ thinkingMs: 0 })

describe("useChats", () => {
  it("starts on one blank chat", () => {
    const { result } = renderHook(() => useChats(fast))
    expect(result.current.chats).toHaveLength(1)
    expect(result.current.active.messages).toEqual([])
  })

  it("titles a chat by its first message and keeps the reply", async () => {
    const { result } = renderHook(() => useChats(fast))
    await act(() => result.current.send("Plan my weekend for me"))
    expect(result.current.active.title).toBe("Plan my weekend for me")
    expect(result.current.active.messages.map((m) => m.role)).toEqual(["user", "assistant"])
    expect(result.current.active.status).toBeNull()
  })

  it("starts a new chat only once the open one has something in it", async () => {
    const { result } = renderHook(() => useChats(fast))
    act(() => result.current.newChat())
    expect(result.current.chats).toHaveLength(1)

    await act(() => result.current.send("Events near me"))
    act(() => result.current.newChat())
    expect(result.current.chats).toHaveLength(2)
    expect(result.current.active.messages).toEqual([])
    expect(result.current.chats[1].title).toBe("Events near me")
  })

  it("goes back to an earlier chat with its messages intact", async () => {
    const { result } = renderHook(() => useChats(fast))
    await act(() => result.current.send("Davido concerts"))
    const first = result.current.active.id
    act(() => result.current.newChat())
    await act(() => result.current.send("How do I get there"))
    act(() => result.current.select(first))
    expect(result.current.active.title).toBe("Davido concerts")
    expect(result.current.active.messages).toHaveLength(2)
  })

  it("lets a chat keep working while another is open", async () => {
    let finish: () => void = () => {}
    const slow: ChatEngine = {
      respond: (_text, { onStatus }) =>
        new Promise((resolve) => {
          onStatus("Searching the web…")
          finish = () => resolve([{ type: "text", text: "Done" }])
        }),
    }
    const { result } = renderHook(() => useChats(slow))
    act(() => {
      void result.current.send("Asake tickets")
    })
    await waitFor(() => expect(result.current.active.status).toBe("Searching the web…"))
    const working = result.current.active.id

    act(() => result.current.newChat())
    expect(result.current.active.status).toBeNull()
    expect(result.current.chats.find((chat) => chat.id === working)?.status).toBe("Searching the web…")

    await act(async () => finish())
    await waitFor(() => expect(result.current.chats.find((chat) => chat.id === working)?.messages).toHaveLength(2))
    expect(result.current.active.messages).toEqual([])
  })

  it("stops the open chat without an error message", async () => {
    const slow: ChatEngine = {
      respond: (_text, { signal }) =>
        new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(new DOMException("stopped", "AbortError")))),
    }
    const { result } = renderHook(() => useChats(slow))
    act(() => {
      void result.current.send("hello")
    })
    await waitFor(() => expect(result.current.active.status).not.toBeNull())
    act(() => result.current.stop())
    await waitFor(() => expect(result.current.active.status).toBeNull())
    expect(result.current.active.messages).toHaveLength(1)
  })
})
