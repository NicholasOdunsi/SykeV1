"use client"

import { Menu } from "@base-ui/react/menu"
import { SignOut } from "@phosphor-icons/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { menuItemClass, menuPopupClass } from "@/components/ui/menu-styles"
import type { Account } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/**
 * The bottom of the sidebar: a Log in button, or once signed in, the person's picture, name and plan. Their row
 * opens a small menu (upward, from the row) with Log out.
 */
export function SidebarAccount({
  account,
  busy,
  onLogIn,
  onLogOut,
}: {
  account: Account | null
  busy: boolean
  onLogIn: () => void
  onLogOut: () => void
}) {
  if (!account) {
    return (
      <Button type="button" onClick={onLogIn} disabled={busy} className="w-full">
        Log in
      </Button>
    )
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Account: ${account.name}`}
        className="flex w-full cursor-pointer items-center gap-3 rounded-inner px-1.5 py-1.5 text-start outline-none transition-surface hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50 data-popup-open:bg-sidebar-accent"
      >
        <Avatar size="lg">
          {account.avatarSrc && <AvatarImage src={account.avatarSrc} alt="" />}
          <AvatarFallback className="bg-foreground text-body-bold text-background">{account.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span title={account.name} className="block truncate text-body-bold">{account.name}</span>
          {account.plan && <span className="block truncate text-xs text-muted-foreground">{account.plan}</span>}
        </span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="top" align="start" sideOffset={6} className="z-70">
          <Menu.Popup className={cn("w-(--anchor-width)", menuPopupClass)}>
            <Menu.Item onClick={onLogOut} className={menuItemClass}>
              <SignOut size={18} aria-hidden="true" />
              Log out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
