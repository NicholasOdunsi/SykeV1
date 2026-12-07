"use client"

import type { ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { CaretUp, X } from "@phosphor-icons/react"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { Button } from "@/components/ui/button"

/**
 * Phone only: a bar docked to the bottom with the event's title, how much was found and the Submit button.
 * Tapping the left side opens the full "your event so far" in a bottom sheet, where conflicts are settled.
 * A dot on the bar means a choice is waiting.
 */
export function SummarySheet({
  title,
  subtitle,
  needsChoice,
  submit,
  open,
  onOpenChange,
  children,
}: {
  title: string
  subtitle: string
  needsChoice: boolean
  submit: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] lg:hidden">
        <Dialog.Trigger className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body-bold">{title}</span>
            <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
          </span>
          {needsChoice && (
            <>
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-foreground" />
              <span className="sr-only">A choice is waiting</span>
            </>
          )}
          <CaretUp size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        </Dialog.Trigger>
        {submit}
      </div>
      <DialogSheet className="border-t border-border">
        <div className="mb-2 flex justify-end">
          <Dialog.Title className="sr-only">Your event so far</Dialog.Title>
          <Dialog.Close render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close" />}>
            <X aria-hidden="true" />
          </Dialog.Close>
        </div>
        {children}
      </DialogSheet>
    </Dialog.Root>
  )
}
