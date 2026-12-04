"use client"

import { useRef, useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Export, X } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import type { PlanSummary } from "@/lib/schemas"

/** Shares a plan summary with the device or opens a copyable preview. */
export function PlanShareButton({ plan }: { plan: PlanSummary }) {
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState("")
  const trigger = useRef<HTMLButtonElement>(null)
  const preview = useRef<HTMLTextAreaElement>(null)
  const summary = [plan.name, ...(plan.events ?? []).map((event) => `• ${event.title}`)].join("\n")

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: plan.name, text: summary })
        return
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return
      }
    }

    setFeedback("")
    setOpen(true)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary)
      setFeedback("Plan summary copied.")
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setFeedback("Summary selected. Use your device’s copy command.")
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Button ref={trigger} type="button" variant="ghost" size="icon" aria-label="Share plan" title="Share plan" onClick={() => void share()}>
        <Export aria-hidden="true" />
      </Button>
      <DialogSheet finalFocus={trigger}>
        <div className="mb-3 flex items-center justify-between">
          <Dialog.Title className="text-title-body">Share plan</Dialog.Title>
          <Dialog.Close render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close share" />}>
            <X aria-hidden="true" />
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">Copy the plan summary to share it.</Dialog.Description>
        <textarea
          ref={preview}
          aria-label="Plan summary"
          value={summary}
          readOnly
          rows={6}
          className="block w-full resize-y rounded-lg bg-muted p-3 text-body-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="button" className="mt-4 w-full" onClick={() => void copy()}>Copy summary</Button>
        <p role="status" className="text-body text-muted-foreground empty:hidden [&:not(:empty)]:mt-2">{feedback}</p>
      </DialogSheet>
    </Dialog.Root>
  )
}
