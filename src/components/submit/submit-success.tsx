"use client"

import { Dialog } from "@base-ui/react/dialog"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { Button } from "@/components/ui/button"

/**
 * The thank-you after an event is submitted: a check that draws itself, a short thanks and a Close button.
 * The check is the one bit of delight on this page because it shows once per submission; under reduced
 * motion it just appears with the sheet.
 */
export function SubmitSuccess({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <DialogSheet className="flex flex-col items-center px-6 pt-6 text-center sm:pb-6">
        <svg viewBox="0 0 56 56" aria-hidden="true" className="size-14 shrink-0">
          <circle cx="28" cy="28" r="28" className="origin-center fill-foreground motion-safe:animate-check-disc" />
          <path
            d="M18 29l7 7 13-15"
            pathLength={1}
            strokeDasharray="1"
            className="fill-none stroke-background stroke-[3] [stroke-linecap:round] [stroke-linejoin:round] motion-safe:animate-check-tick"
          />
        </svg>
        <Dialog.Title className="mt-4 text-title-subsection">Thank you for submitting</Dialog.Title>
        <Dialog.Description className="mt-1 max-w-80 text-body text-muted-foreground">
          You&apos;re making Syke better for everyone planning a night out. We&apos;ll check the details and list it soon.
        </Dialog.Description>
        <Dialog.Close render={<Button type="button" variant="secondary" size="lg" className="mt-6 w-full" />}>
          Close
        </Dialog.Close>
      </DialogSheet>
    </Dialog.Root>
  )
}
