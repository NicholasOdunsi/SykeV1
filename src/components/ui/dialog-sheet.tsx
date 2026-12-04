"use client"

import { Dialog } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"

/**
 * The popup of a dialog: a bottom sheet on a phone, centred from `sm` up, with 8px corners and no outline
 * (the shadow lifts it). It slides over 300ms on the
 * drawer curve (a fade from `sm` up) and just appears under reduced motion. Put the title, content and
 * close button inside; Base UI supplies the focus trap and Escape.
 */
export function DialogSheet({ className, children, ...props }: Dialog.Popup.Props) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-70 bg-g900/40 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0" />
      <Dialog.Popup
        className={cn(
          "fixed inset-x-0 bottom-0 z-70 max-h-[90dvh] overflow-auto rounded-t-sheet bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] shadow-lg outline-none motion-safe:transition-[translate,opacity] motion-safe:duration-300 motion-safe:ease-(--ease-drawer) motion-safe:data-ending-style:translate-y-full motion-safe:data-starting-style:translate-y-full sm:inset-auto sm:start-1/2 sm:top-1/2 sm:w-[calc(100%-2rem)] sm:max-w-md sm:-translate-1/2 sm:rounded-sheet motion-safe:sm:data-ending-style:-translate-y-1/2 motion-safe:sm:data-ending-style:opacity-0 motion-safe:sm:data-starting-style:-translate-y-1/2 motion-safe:sm:data-starting-style:opacity-0",
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" className="mx-auto mb-3 block h-1 w-9 rounded-lg bg-border sm:hidden" />
        {children}
      </Dialog.Popup>
    </Dialog.Portal>
  )
}
