"use client"

import { useEffect, useRef, useState } from "react"
import { isAbortError, type ChatContext, type ChatEngine, type ChatMessage } from "@/lib/chat/engine"

export type Chat = {
  id: number
  /** The first thing said, trimmed; "New chat" until then. */
  title: string
  messages: readonly ChatMessage[]
  /** What Syke is doing right now, or null when it isn't working on this chat. */
  status: string | null
}

const FAILED = "Something went wrong on my side. Try that again?"

const titleOf = (text: string) => {
  const flat = text.trim().replace(/\s+/g, " ")
  return flat.length > 48 ? `${flat.slice(0, 47)}…` : flat
}

const draft = (id: number): Chat => ({ id, title: "New chat", messages: [], status: null })

/**
 * Several conversations at once. One is open; the others keep their messages, and a chat Syke is still working
 * on keeps working (its `status` shows in the menu) while you look at another. Starting a new chat when the
 * open one is still empty just stays on it, so there's never more than one blank chat.
 * Kept in memory for now: closing the page forgets them.
 */
export function useChats(engine: ChatEngine) {
  const nextId = useRef(1)
  const controllers = useRef(new Map<number, AbortController>())
  const [chats, setChats] = useState<readonly Chat[]>(() => [draft(0)])
  const [activeId, setActiveId] = useState(0)

  // Nothing should answer a screen that's gone.
  useEffect(() => {
    const running = controllers.current
    return () => running.forEach((controller) => controller.abort())
  }, [])

  const active = chats.find((chat) => chat.id === activeId) ?? chats[0]

  const update = (id: number, change: (chat: Chat) => Chat) => setChats((all) => all.map((chat) => (chat.id === id ? change(chat) : chat)))

  function newChat() {
    if (active.messages.length === 0) return
    const id = nextId.current++
    setChats((all) => [draft(id), ...all])
    setActiveId(id)
  }

  async function send(text: string, context?: ChatContext) {
    const id = activeId
    if (controllers.current.has(id)) return
    const controller = new AbortController()
    controllers.current.set(id, controller)
    const userId = nextId.current++
    update(id, (chat) => ({
      ...chat,
      title: chat.messages.length === 0 ? titleOf(text) : chat.title,
      messages: [...chat.messages, { id: userId, role: "user", text }],
      status: "Thinking…",
    }))
    try {
      const parts = await engine.respond(text, { signal: controller.signal, onStatus: (status) => update(id, (chat) => ({ ...chat, status })) }, context)
      const replyId = nextId.current++
      update(id, (chat) => ({ ...chat, messages: [...chat.messages, { id: replyId, role: "assistant", parts }] }))
    } catch (error) {
      // Stopping is the person's choice, not a failure: just leave what's there.
      if (!isAbortError(error)) {
        const replyId = nextId.current++
        update(id, (chat) => ({ ...chat, messages: [...chat.messages, { id: replyId, role: "assistant", parts: [{ type: "text", text: FAILED }] }] }))
      }
    } finally {
      controllers.current.delete(id)
      update(id, (chat) => ({ ...chat, status: null }))
    }
  }

  return {
    chats,
    active,
    newChat,
    select: setActiveId,
    send,
    stop: () => controllers.current.get(activeId)?.abort(),
  }
}
