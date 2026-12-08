"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { Plus, SidebarSimple, UploadSimple } from "@phosphor-icons/react"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type MenuChat = { id: number; title: string; working: boolean }

const row =
  "flex w-full cursor-pointer items-center gap-3 rounded-inner px-2.5 py-2 text-start outline-none transition-surface hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50"

/**
 * The sidebar's contents, top to bottom: the logo with a button that closes the sidebar, New chat,
 * Submit an event, the chat history, and the footer: the theme choice, then `account` (log in, or who is signed in).
 */
export function MenuPanel({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onClose,
  account,
}: {
  chats: readonly MenuChat[]
  activeChatId: number
  onNewChat: () => void
  onSelectChat: (id: number) => void
  onClose: () => void
  account?: ReactNode
}) {

  return (
    <div data-slot="menu-panel" className="flex h-full min-h-0 flex-col">
      <div className="flex h-12 shrink-0 items-center justify-between ps-2.5">
        {/* The wordmark is a mask filled with the text colour, so it follows light and dark. */}
        <span role="img" aria-label="Syke" className="block aspect-[392/217] w-12 bg-foreground [mask-image:url(/syke-logo.svg)] [mask-repeat:no-repeat] [mask-size:contain]" />
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close sidebar" title="Close sidebar" className="text-muted-foreground hover:bg-sidebar-accent">
          <SidebarSimple aria-hidden="true" />
        </Button>
      </div>

      <nav aria-label="Actions" className="mt-3 shrink-0">
        <button type="button" onClick={onNewChat} className={row}>
          <Plus size={18} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="text-body">New chat</span>
        </button>
        <Link href="/submit" className={row}>
          <UploadSimple size={18} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="text-body">Submit an event</span>
        </Link>
      </nav>

      <section aria-label="Chats" className="mt-5 flex min-h-0 flex-1 flex-col">
        <h2 className="px-2.5 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Chats</h2>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 [scrollbar-width:thin]">
          {chats.length === 0 && <p className="px-2.5 py-2 text-body text-muted-foreground">Your chats will show up here.</p>}
          {chats.length > 0 && (
            <ul>
              {chats.map((chat) => (
                <li key={chat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectChat(chat.id)}
                    aria-current={chat.id === activeChatId || undefined}
                    title={chat.title}
                    className={cn(row, chat.id === activeChatId && "bg-sidebar-accent")}
                  >
                    <span className="min-w-0 flex-1 truncate text-body">{chat.title}</span>
                    {chat.working && (
                      <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <span aria-hidden="true" className="flex gap-0.5">
                          <i className="size-1 rounded-full bg-foreground opacity-30" />
                          <i className="size-1 rounded-full bg-foreground opacity-60" />
                          <i className="size-1 rounded-full bg-foreground" />
                        </span>
                        Working
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <footer className="shrink-0 space-y-3 border-t border-sidebar-border pt-3">
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Appearance</p>
          <ThemeToggle className="ring-0" />
        </div>
        {account}
      </footer>
    </div>
  )
}
