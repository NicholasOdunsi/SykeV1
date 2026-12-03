"use client"

import { Menu } from "@base-ui/react/menu"
import { CaretDown, UsersThree } from "@phosphor-icons/react"
import { menuItemClass, menuPopupClass } from "@/components/home/menu-styles"

/**
 * "Find plans": a pill centred at the bottom of the empty home screen, with a down arrow, inverted against the
 * page (black on white, white on black). It opens upward into a dropdown for plans by other people; your own
 * plans will join it as they're built. The home screen takes it away once a conversation starts.
 * Not wired yet: there are no shared plans to find until accounts and plans exist.
 * Motion (animate skill): the dropdown opens from the pill, scaling from 0.96 with a fade over 150ms on the
 * strong ease-out, and the arrow turns over with it; reduced motion keeps only the fade.
 */
export function FindPlansMenu() {
  return (
    <div data-slot="find-plans-anchor" className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-40 flex justify-center">
      <Menu.Root>
        <Menu.Trigger className="group/menu pointer-events-auto flex h-11 cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 text-body-bold text-background shadow-md transition-press outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] motion-reduce:active:scale-100">
          Find plans
          <CaretDown
            size={16}
            weight="bold"
            aria-hidden="true"
            className="group-data-[popup-open]/menu:rotate-180 motion-safe:transition-[rotate] motion-safe:duration-150 motion-safe:ease-out"
          />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="top" align="center" sideOffset={8} className="z-70">
            <Menu.Popup data-slot="find-plans-menu" className={`w-60 ${menuPopupClass}`}>
              <Menu.Item className={menuItemClass}>
                <UsersThree size={18} aria-hidden="true" />
                Plans by others
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}
