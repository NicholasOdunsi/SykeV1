"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Dialog } from "@base-ui/react/dialog"
import { EventPoster } from "@/components/events/event-poster"
import { planAccent } from "@/components/events/plan-banner"
import type { PlanDetailActions } from "@/components/events/plan-detail"
import { PlanDialogContent } from "@/components/events/plan-dialog-content"
import { Button } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import type { CalendarEvent, PlanSummary } from "@/lib/schemas"

/** Shows the current plan above the composer and confirms a new save with its poster. */
export function ChatPlanPill({ plan, arrival, onArrivalEnd, ...actions }: {
  plan: PlanSummary
  arrival: { event: CalendarEvent; source: DOMRect } | null
  onArrivalEnd: () => void
} & PlanDetailActions) {
  const [open, setOpen] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const dot = useRef<HTMLSpanElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const poster = useRef<HTMLSpanElement>(null)
  const canAnimate = Boolean(arrival) && !reducedMotion
  const eventCount = `${plan.eventCount} ${plan.eventCount === 1 ? "event" : "events"}`

  useEffect(() => {
    const target = dot.current
    const flyer = poster.current
    if (!canAnimate || !arrival || !target || !flyer?.animate) return

    const from = arrival.source
    if (!from.width || from.bottom < 0 || from.top > window.innerHeight) return
    const to = target.getBoundingClientRect()
    const width = flyer.offsetWidth
    const position = (box: DOMRect, scale: number) =>
      `translate(${box.left + (box.width - width) / 2}px, ${box.top + (box.height - width) / 2}px) scale(${scale})`
    const styles = getComputedStyle(target)
    const flight = flyer.animate(
      [{ transform: position(from, from.width / width), opacity: 1 }, { transform: position(to, to.width / width), opacity: 0 }],
      { duration: 290, easing: styles.getPropertyValue("--ease-in-out").trim() || "ease-in-out" },
    )
    const settle = count.current?.animate(
      [{ transform: "translateY(3px) scale(0.9)", opacity: 0.65 }, { transform: "none", opacity: 1 }],
      { delay: 130, duration: 160, easing: styles.getPropertyValue("--ease-out").trim() || "ease-out", fill: "backwards" },
    )
    flight.onfinish = onArrivalEnd
    return () => {
      flight.cancel()
      settle?.cancel()
    }
  }, [arrival, canAnimate, onArrivalEnd])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`View ${plan.name}, ${eventCount}`}
            title={plan.name}
            className="max-w-44 min-w-0 shrink gap-2 rounded-full border-0 bg-background px-3 shadow-sm dark:bg-g600 dark:hover:bg-g500"
          />
        }
      >
        <span aria-hidden="true" ref={dot} className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: planAccent(plan) }} />
        <span className="min-w-0 truncate">{plan.name}</span>
        <span ref={count} className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums dark:text-g50">{eventCount}</span>
      </Dialog.Trigger>
      {canAnimate && arrival && createPortal(
        <span
          ref={poster}
          data-slot="chat-plan-arrival"
          aria-hidden="true"
          className="pointer-events-none fixed start-0 top-0 z-[75] size-10 overflow-hidden rounded-lg opacity-0"
        >
          <EventPoster title={arrival.event.title} src={arrival.event.posterSrc} className="size-full" />
        </span>,
        document.body,
      )}
      <PlanDialogContent plan={plan} onClose={() => setOpen(false)} {...actions} />
    </Dialog.Root>
  )
}
