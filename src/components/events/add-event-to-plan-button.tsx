"use client"

import { useState } from "react"
import { Menu } from "@base-ui/react/menu"
import { CalendarHeart, Check, Plus } from "@phosphor-icons/react"
import { defaultPlanColor } from "@/components/events/plan-color-picker"
import { NewPlanDialog } from "@/components/events/new-plan-dialog"
import { Button } from "@/components/ui/button"
import { menuItemClass, menuPopupClass } from "@/components/ui/menu-styles"
import { findPlanEventIndex } from "@/lib/plan-events"
import type { CalendarEvent, PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

export type EventPlanDestinations = {
  plans: readonly PlanSummary[]
  onSavedChange: (plan: PlanSummary, event: CalendarEvent, saved: boolean) => void
  onCreate: (plan: PlanSummary) => void
}

/** Add an event to an existing plan or start a new plan with that event. */
export function AddEventToPlanButton({ event, destinations }: { event: CalendarEvent; destinations: EventPlanDestinations }) {
  const [creating, setCreating] = useState(false)
  const [announcement, setAnnouncement] = useState("")

  return (
    <>
      <Menu.Root>
        <Menu.Trigger render={<Button type="button" variant="ghost" size="icon-sm" className="h-7 w-6 sm:size-7" aria-label={`Add to plan: ${event.title}`} title="Add to plan" />}>
          <CalendarHeart aria-hidden="true" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={4} className="z-80">
            <Menu.Popup className={cn(menuPopupClass, "max-h-(--available-height) w-56 max-w-(--available-width) overflow-y-auto")}>
              {destinations.plans.map((plan) => {
                const added = findPlanEventIndex(plan.events ?? [], event) >= 0
                return (
                  <Menu.Item
                    key={plan.id}
                    disabled={added}
                    className={cn(menuItemClass, "justify-between data-disabled:cursor-default data-disabled:text-muted-foreground")}
                    onClick={() => {
                      destinations.onSavedChange(plan, event, true)
                      setAnnouncement(`Added to ${plan.name}`)
                    }}
                  >
                    <span className="truncate" title={plan.name}>{plan.name}</span>
                    {added && <><Check size={16} aria-hidden="true" className="shrink-0" /><span className="sr-only">, already added</span></>}
                  </Menu.Item>
                )
              })}
              <Menu.Item className={menuItemClass} onClick={() => setCreating(true)}>
                <Plus size={16} aria-hidden="true" />
                New plan
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
      <span role="status" className="sr-only">{announcement}</span>
      {creating && (
        <NewPlanDialog
          open={creating}
          onOpenChange={setCreating}
          initial={{ name: "", color: defaultPlanColor, events: [{ ...event, addedBy: "You" }] }}
          onCreate={(plan) => {
            destinations.onCreate(plan)
            setAnnouncement(`Added to ${plan.name}`)
          }}
        />
      )}
    </>
  )
}
