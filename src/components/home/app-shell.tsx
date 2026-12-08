"use client"

import { useState, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { HomeSidebar } from "@/components/home/home-sidebar"
import { SidebarAccount } from "@/components/home/sidebar-account"
import { AppChatsContext } from "@/hooks/use-app-chats"
import { useChats } from "@/hooks/use-chats"
import { logIn } from "@/lib/auth"
import type { ChatEngine } from "@/lib/chat/engine"
import { mockEngine } from "@/lib/chat/mock-engine"
import type { Account } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/**
 * The frame around the chat app's pages: the sidebar plus the chats it lists, kept here so they live on while
 * you visit another page. Pages move over by `--sidebar-w` (16rem while the docked sidebar is open from `lg` up).
 * Starting or opening a chat from another page goes back home to show it. Signing in is stubbed (`logIn`).
 */
export function AppShell({ engine = mockEngine, children }: { engine?: ChatEngine; children: ReactNode }) {
  const chats = useChats(engine)
  const [chatRequests, setChatRequests] = useState(0)
  const [open, setOpen] = useState(true)
  // Signed-in state lives here for now and is forgotten on reload, like the chats.
  const [account, setAccount] = useState<Account | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)
  const onHome = usePathname() === "/"
  const router = useRouter()
  const history = chats.chats
    .filter((chat) => chat.messages.length > 0)
    .map((chat) => ({ id: chat.id, title: chat.title, working: chat.status !== null }))

  function showChat(change: () => void) {
    change()
    setChatRequests((n) => n + 1)
    if (!onHome) router.push("/")
  }

  async function signIn() {
    setLoggingIn(true)
    try {
      setAccount(await logIn())
    } finally {
      setLoggingIn(false)
    }
  }

  return (
    <AppChatsContext value={{ ...chats, chatRequests }}>
      <div className={cn("flex flex-1 flex-col [--sidebar-w:0px]", open && "lg:[--sidebar-w:16rem]")}>
        <HomeSidebar
          chats={history}
          activeChatId={onHome ? chats.active.id : -1}
          onNewChat={() => showChat(chats.newChat)}
          onSelectChat={(id) => showChat(() => chats.select(id))}
          open={open}
          onOpenChange={setOpen}
          account={<SidebarAccount account={account} busy={loggingIn} onLogIn={signIn} onLogOut={() => setAccount(null)} />}
        />
        {children}
      </div>
    </AppChatsContext>
  )
}
