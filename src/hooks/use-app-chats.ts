"use client"

import { createContext, useContext } from "react"
import type { useChats } from "@/hooks/use-chats"

export type AppChats = ReturnType<typeof useChats> & {
  /** Goes up each time the sidebar starts or opens a chat, so the home screen can switch back to the chat view. */
  chatRequests: number
}

export const AppChatsContext = createContext<AppChats | null>(null)

/** The chats shared by every page under `AppShell`. */
export function useAppChats(): AppChats {
  const chats = useContext(AppChatsContext)
  if (!chats) throw new Error("useAppChats must be used inside AppShell.")
  return chats
}
