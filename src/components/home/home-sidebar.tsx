"use client"

import { useState, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { List } from "@phosphor-icons/react"
import { MenuPanel, type MenuChat } from "@/components/home/menu-panel"
import { Button } from "@/components/ui/button"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

const panelClass = "flex flex-col bg-sidebar text-sidebar-foreground px-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"

/**
 * The chat sidebar. From `lg` up it is docked at the left and pushes the page over; its own button folds it
 * away and the menu button brings it back (`open` belongs to the page, which moves with it). Below `lg`
 * there is no room to push, so the same panel slides in over the page from the left and closes after a pick.
 * Motion (animate skill): 300ms on the drawer curve, transform only for the panel; reduced motion snaps.
 */
export function HomeSidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  open,
  onOpenChange,
  account,
}: {
  chats: readonly MenuChat[]
  activeChatId: number
  onNewChat: () => void
  onSelectChat: (id: number) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The footer's log in / account area. */
  account?: ReactNode
}) {
  const wide = useMediaQuery("(min-width: 1024px)")
  const [phoneOpen, setPhoneOpen] = useState(false)

  function panel(close: () => void, closeAfterPick: boolean) {
    return (
      <MenuPanel
        chats={chats}
        activeChatId={activeChatId}
        onClose={close}
        account={account}
        onNewChat={() => { onNewChat(); if (closeAfterPick) close() }}
        onSelectChat={(id) => { onSelectChat(id); if (closeAfterPick) close() }}
      />
    )
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label="Open sidebar"
        aria-expanded={wide ? open : phoneOpen}
        onClick={() => (wide ? onOpenChange(true) : setPhoneOpen(true))}
        className={cn(
          "fixed start-4 top-[max(0.75rem,env(safe-area-inset-top,0px))] z-40 size-12 rounded-lg bg-background shadow-sm hover:bg-background",
          open && "lg:hidden",
        )}
      >
        <List weight="bold" className="size-6" aria-hidden="true" />
      </Button>

      <aside
        aria-label="Sidebar"
        data-slot="home-sidebar"
        inert={!open}
        className={cn(
          panelClass,
          "fixed inset-y-0 start-0 z-50 hidden w-64 border-e border-sidebar-border lg:flex motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-(--ease-drawer)",
          !open && "-translate-x-full",
        )}
      >
        {panel(() => onOpenChange(false), false)}
      </aside>

      <Dialog.Root open={phoneOpen && !wide} onOpenChange={setPhoneOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-70 bg-g900/40 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0" />
          <Dialog.Popup
            data-slot="home-sidebar"
            className={cn(
              panelClass,
              "fixed inset-y-0 start-0 z-70 w-[min(18rem,85vw)] shadow-lg outline-none motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-(--ease-drawer) motion-safe:data-ending-style:-translate-x-full motion-safe:data-starting-style:-translate-x-full",
            )}
          >
            <Dialog.Title className="sr-only">Sidebar</Dialog.Title>
            {panel(() => setPhoneOpen(false), true)}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
