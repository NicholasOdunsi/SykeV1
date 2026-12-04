"use client"

import { useState, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { PlanBanner } from "@/components/events/plan-banner"
import type { PlanDetailActions } from "@/components/events/plan-detail"
import { PlanDialogContent } from "@/components/events/plan-dialog-content"
import { PlanFrame } from "@/components/events/plan-frame"
import { Button } from "@/components/ui/button"
import type { PlanDiscovery, PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/**
 * Previews a plan, and opens it full screen (`PlanDetail`) for its timeline, calendar and actions.
 * `banner` is the cover (the chat reply and your own plans); `frame` is three posters framed, for plans
 * by other people. The remix, remove and invite actions are passed straight on to the opened plan.
 */
export function PlanCard({ plan, footer, showViewAction, className, variant = "banner", ...actions }: {
  plan: PlanSummary | PlanDiscovery
  /** An action inside the cover, under the posters, like Save plan. */
  footer?: ReactNode
  /** Adds an explicit View plan action to the banner footer in chat. */
  showViewAction?: boolean
  className?: string
  variant?: "banner" | "frame"
} & PlanDetailActions) {
  const [open, setOpen] = useState(false)
  const bannerFooter = showViewAction ? (
    <div className={cn("grid gap-2", footer && "@[240px]:grid-cols-2")}>
      {footer}
      <Dialog.Trigger render={<Button type="button" variant="outline" className="h-11 w-full" />}>
        View plan
      </Dialog.Trigger>
    </div>
  ) : footer

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <article data-slot="plan-card" className={cn("@container flex w-full max-w-chat-result flex-col", className)}>
        <div className="transition-press relative isolate flex flex-1 flex-col rounded-lg motion-safe:has-[[data-slot=plan-trigger]:active]:scale-[0.98]">
          {variant === "frame" ? <PlanFrame plan={plan} /> : <PlanBanner plan={plan} footer={bannerFooter} />}
          <Dialog.Trigger
            data-slot="plan-trigger"
            aria-label={`Open ${plan.name}`}
            className="absolute inset-0 z-20 cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          />
        </div>
      </article>
      <PlanDialogContent plan={plan} onClose={() => setOpen(false)} {...actions} />
    </Dialog.Root>
  )
}
