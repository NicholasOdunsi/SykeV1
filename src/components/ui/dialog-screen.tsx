"use client"

import { Dialog } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"

/**
 * The popup of a dialog that takes the whole screen, like opening a page: it rises 16px and fades in over
 * 300ms on the drawer curve, and just appears under reduced motion. The content scrolls inside it. Put a
 * header with a back button and a Dialog.Title inside; Base UI supplies the focus trap and Escape.
 */
export function DialogScreen({ className, children, ...props }: Dialog.Popup.Props) {
  return (
    <Dialog.Portal>
      <Dialog.Popup
        className={cn(
          "fixed inset-0 z-70 flex flex-col overflow-y-auto bg-background text-foreground outline-none motion-safe:transition-[translate,opacity] motion-safe:duration-300 motion-safe:ease-(--ease-drawer) motion-safe:data-ending-style:translate-y-4 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:translate-y-4 motion-safe:data-starting-style:opacity-0",
          className,
        )}
        {...props}
      >
        {children}
      </Dialog.Popup>
    </Dialog.Portal>
  )
}
