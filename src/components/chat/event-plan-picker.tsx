"use client"

import { useState, type RefObject } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Plus, X } from "@phosphor-icons/react"
import type { EventPlanDestinations } from "@/components/events/add-event-to-plan-button"
import { NewPlanDialog } from "@/components/events/new-plan-dialog"
import { planAccent } from "@/components/events/plan-banner"
import { defaultPlanColor } from "@/components/events/plan-color-picker"
import { Button } from "@/components/ui/button"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { findPlanEventIndex } from "@/lib/plan-events"
import type { CalendarEvent, PlanSummary } from "@/lib/schemas"

/** Chooses a destination for a chat event or changes where the next events will go. */
export function EventPlanPicker({ event, open, activePlanId, destinations, opener, onClose, onSelect }: {
  event: CalendarEvent | null
  open: boolean
  activePlanId?: string
  destinations: EventPlanDestinations
  opener: RefObject<HTMLButtonElement | null>
  onClose: () => void
  onSelect: (plan: PlanSummary, event: CalendarEvent | null, animate: boolean) => void
}) {
  const [creating, setCreating] = useState(false)

  return (
    <>
      <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose() }}>
        <DialogSheet finalFocus={opener}>
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="text-title-body">{event ? "Add to plan" : "Change plan"}</Dialog.Title>
            <Dialog.Close render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close plan picker" />}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mb-2 truncate text-body text-muted-foreground" title={event?.title}>
            {event?.title ?? "Choose where new events from this chat go."}
          </Dialog.Description>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start px-2"
            onClick={() => setCreating(true)}
          >
            <Plus aria-hidden="true" />
            Create new plan
          </Button>
          <ul className="max-h-64 overflow-y-auto">
            {destinations.plans.map((plan) => {
              const added = event !== null && findPlanEventIndex(plan.events ?? [], event) >= 0
              const current = event === null && plan.id === activePlanId
              return (
                <li key={plan.id}>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={added || current}
                    className="h-12 w-full justify-start gap-2.5 px-2 disabled:opacity-75"
                    onClick={(click) => {
                      if (event) destinations.onSavedChange(plan, event, true)
                      onSelect(plan, event, click.detail > 0)
                    }}
                  >
                    <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: planAccent(plan) }} />
                    <span title={plan.name} className="min-w-0 flex-1 truncate text-start">{plan.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {added ? "Already added" : current ? "Current plan" : `${plan.eventCount} ${plan.eventCount === 1 ? "event" : "events"}`}
                    </span>
                  </Button>
                </li>
              )
            })}
          </ul>
          {creating && (
            <NewPlanDialog
              open
              onOpenChange={setCreating}
              initial={event ? { name: "", color: defaultPlanColor, events: [{ ...event, addedBy: "You" }] } : undefined}
              onCreate={(plan) => {
                destinations.onCreate(plan)
                onSelect(plan, event, false)
              }}
            />
          )}
        </DialogSheet>
      </Dialog.Root>
    </>
  )
}
