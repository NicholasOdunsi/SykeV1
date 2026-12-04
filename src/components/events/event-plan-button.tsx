"use client"

import type { ComponentProps, RefObject } from "react"
import { SaveToPlanButton } from "@/components/events/save-to-plan-button"
import { findPlanEventIndex } from "@/lib/plan-events"
import type { CalendarEvent, PlanSummary } from "@/lib/schemas"

export type EventPlanControls = {
  activePlan?: PlanSummary
  onToggle: (event: CalendarEvent, trigger: HTMLButtonElement, source: DOMRect | null) => void
}

/** Shows the save state for this dated event in the plan selected in chat. */
export function EventPlanButton({ event, controls, artwork, label = event.title, ...props }: {
  event: CalendarEvent
  controls?: EventPlanControls
  artwork?: RefObject<HTMLElement | null>
  label?: string
} & Pick<ComponentProps<typeof SaveToPlanButton>, "size" | "className" | "iconClassName">) {
  if (!controls) return <SaveToPlanButton label={label} {...props} />

  const plan = controls.activePlan
  const saved = findPlanEventIndex(plan?.events ?? [], event) >= 0
  const target = plan?.name ?? "a plan"

  return (
    <SaveToPlanButton
      {...props}
      label={label}
      saved={saved}
      aria-haspopup={plan ? undefined : "dialog"}
      actionLabel={`Add ${label} to ${target}`}
      title={saved ? `Remove from ${target}` : `Add to ${target}`}
      onClick={(click) => {
        const artworkBounds = click.detail > 0 ? artwork?.current?.getBoundingClientRect() : null
        const size = artworkBounds ? Math.min(artworkBounds.width, artworkBounds.height, 64) : 0
        const source = artworkBounds && size > 0 ? new DOMRect(
          artworkBounds.left + (artworkBounds.width - size) / 2,
          artworkBounds.top + (artworkBounds.height - size) / 2,
          size,
          size,
        ) : null
        controls.onToggle(event, click.currentTarget, source)
      }}
    />
  )
}
