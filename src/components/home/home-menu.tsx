"use client"

import { useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { List } from "@phosphor-icons/react"
import { MenuPanel, type MenuChat } from "@/components/home/menu-panel"
import { menuPopupClass } from "@/components/ui/menu-styles"
import { Button } from "@/components/ui/button"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

const menuButton = <Button type="button" variant="ghost" size="icon-lg" aria-label="Menu" className="size-12 rounded-lg bg-background shadow-sm hover:bg-background" />

/** Opens the same compact chat dropdown on phones and desktops. */
export function HomeMenu({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
}: {
  chats: readonly MenuChat[]
  activeChatId: number
  onNewChat: () => void
  onSelectChat: (id: number) => void
}) {
  const [open, setOpen] = useState(false)
  const wide = useMediaQuery("(min-width: 1024px)")

  return (
    <div data-slot="home-menu-anchor" className="fixed start-4 top-[max(0.75rem,env(safe-area-inset-top,0px))] z-40">
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger render={menuButton}>
          <List weight="bold" className="size-6" aria-hidden="true" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={16} className="z-70">
            <Popover.Popup
              data-slot="home-menu"
              initialFocus={(interaction) => wide || interaction === "keyboard" ? true : false}
              className={cn(menuPopupClass, "border-border/40 flex max-h-[min(36rem,var(--available-height))] w-[min(22rem,calc(100vw-2rem))] flex-col p-3")}
            >
              <Popover.Title className="sr-only">Menu</Popover.Title>
              <MenuPanel
                chats={chats}
                activeChatId={activeChatId}
                appearance={!wide}
                onNewChat={() => { onNewChat(); setOpen(false) }}
                onSelectChat={(id) => { onSelectChat(id); setOpen(false) }}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
