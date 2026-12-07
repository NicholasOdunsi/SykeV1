"use client"

import { useState } from "react"
import Link from "next/link"
import { MagnifyingGlass, NotePencil, UploadSimple } from "@phosphor-icons/react"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type MenuChat = { id: number; title: string; working: boolean }

const row =
  "flex w-full cursor-pointer items-center gap-3 rounded-inner px-2.5 py-2 text-start outline-none transition-surface hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"

/** Search chat history and start a new chat from the same toolbar. */
export function MenuPanel({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  appearance = false,
}: {
  chats: readonly MenuChat[]
  activeChatId: number
  onNewChat: () => void
  onSelectChat: (id: number) => void
  appearance?: boolean
}) {
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const shownChats = chats.filter((chat) => chat.title.toLowerCase().includes(needle))
  const nothing = needle !== "" && shownChats.length === 0

  return (
    <div data-slot="menu-panel" className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex shrink-0 items-center gap-2">
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-muted px-3 text-muted-foreground dark:bg-background focus-within:ring-2 focus-within:ring-ring/50">
          <MagnifyingGlass size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats"
            aria-label="Search chats"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-body-lg text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
        <Button type="button" variant="ghost" size="icon" onClick={onNewChat} aria-label="New chat" title="New chat" className="size-9">
          <NotePencil aria-hidden="true" />
        </Button>
      </div>

      <Link href="/submit" className={cn(row, "shrink-0")}>
        <UploadSimple size={18} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="text-body">Submit an event</span>
      </Link>

      <div className="-mx-1 min-h-0 flex-1 space-y-4 overflow-y-auto px-1 [scrollbar-width:thin]">
        {nothing && <p className="px-2.5 py-6 text-center text-body text-muted-foreground">{`Nothing matches “${query.trim()}”.`}</p>}

        {(shownChats.length > 0 || needle === "") && (
          <section aria-label="Chats">
            <h3 className="px-2.5 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">Chats</h3>
            {shownChats.length === 0 ? (
              <p className="px-2.5 py-2 text-body text-muted-foreground">Your chats will show up here.</p>
            ) : (
              <ul>
                {shownChats.map((chat) => (
                  <li key={chat.id}>
                    <button
                      type="button"
                      onClick={() => onSelectChat(chat.id)}
                      aria-current={chat.id === activeChatId || undefined}
                      className={cn(row, chat.id === activeChatId && "bg-muted")}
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
          </section>
        )}
      </div>

      {appearance && (
        <div className="flex shrink-0 items-center justify-between border-t border-border px-1 pt-3">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Appearance</p>
          <ThemeToggle className="ring-0" />
        </div>
      )}
    </div>
  )
}
