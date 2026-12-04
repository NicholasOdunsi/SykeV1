"use client"

import { useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Menu } from "@base-ui/react/menu"
import { CaretLeft, DotsThreeVertical, Shuffle, Trash, UserPlus } from "@phosphor-icons/react"
import type { EventPlanDestinations } from "@/components/events/add-event-to-plan-button"
import { EventCalendar } from "@/components/events/event-calendar"
import { NewPlanDialog } from "@/components/events/new-plan-dialog"
import { planAccent } from "@/components/events/plan-banner"
import { PlanContributorAvatar } from "@/components/events/plan-contributor-avatar"
import { PlanInviteDialog } from "@/components/events/plan-invite-dialog"
import { PlanShareButton } from "@/components/events/plan-share-button"
import { PlanTimeline } from "@/components/events/plan-timeline"
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { menuItemClass, menuPopupClass } from "@/components/ui/menu-styles"
import type { CalendarEvent, PlanCollaborator, PlanDiscovery, PlanSummary } from "@/lib/schemas"

export type PlanDetailActions = {
  /** Someone else's plan: remix it. The New plan dialog opens filled in with it, and the plan made there comes back here. */
  onRemix?: (plan: PlanSummary) => void
  /** Your own plan: remove it (from the menu, after a confirmation). */
  onRemove?: () => void
  /** Your own plan: the people invited to it changed. */
  onInvitedChange?: (invited: PlanCollaborator[]) => void
  /** Your own plan: make a new join code, so the old one stops working. */
  onNewCode?: () => void
  destinations?: EventPlanDestinations
}

/**
 * An opened plan, full screen: a back button and the plan's name; for your own plan the people in it (tap
 * to invite more), share and a menu with remove, for someone else's a Remix plan button. Below, the events
 * as poster tiles on a timeline, and from `lg` up the month's calendar beside it.
 */
export function PlanDetail({ plan, onRemix, onRemove, onInvitedChange, onNewCode, destinations, onClose }: { plan: PlanSummary | PlanDiscovery; onClose: () => void } & PlanDetailActions) {
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [remixing, setRemixing] = useState(false)
  const [announcement, setAnnouncement] = useState("")
  const events = plan.events ?? []
  const people = plan.collaborators ?? []
  const month = events.length > 0 ? [...events].sort((a, b) => a.date.localeCompare(b.date))[0].date.slice(0, 7) : null
  const own = Boolean(onRemove || onInvitedChange)
  const editablePlan = own && destinations?.plans.find(({ id }) => id === plan.id)

  function removeEvent(event: CalendarEvent) {
    if (!editablePlan || !destinations) return
    destinations.onSavedChange(editablePlan, event, false)
    setAnnouncement(`Removed ${event.title} from ${plan.name}`)
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center gap-1 bg-background px-2 pt-[max(1.25rem,env(safe-area-inset-top,0px))] pb-3 sm:px-4 sm:pt-6">
        <Dialog.Close render={<Button type="button" variant="ghost" size="icon" aria-label="Close plan" />}>
          <CaretLeft aria-hidden="true" />
        </Dialog.Close>
        <Dialog.Title title={plan.name} className="min-w-0 flex-1 truncate px-1 text-title-body">{plan.name}</Dialog.Title>
        <Dialog.Description className="sr-only">The events in this plan, by date.</Dialog.Description>
        {onRemix && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setRemixing(true)}>
            <Shuffle aria-hidden="true" />
            Remix plan
          </Button>
        )}
        {onInvitedChange && (
          <button
            type="button"
            aria-label="Add collaborators"
            onClick={() => setInviting(true)}
            className="flex h-10 shrink-0 cursor-pointer items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <AvatarGroup aria-hidden="true" className="-space-x-1 *:data-[slot=avatar]:size-5">
              {people.slice(0, 2).map((person) => (
                <PlanContributorAvatar key={person.email} contributor={person.email} />
              ))}
              <Avatar size="sm">
                <AvatarFallback><UserPlus size={12} aria-hidden="true" /></AvatarFallback>
              </Avatar>
            </AvatarGroup>
          </button>
        )}
        {own && <PlanShareButton plan={plan} />}
        {onRemove && (
          <Menu.Root>
            <Menu.Trigger render={<Button type="button" variant="ghost" size="icon" aria-label="More options" />}>
              <DotsThreeVertical weight="bold" aria-hidden="true" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner side="bottom" align="end" sideOffset={4} className="z-80">
                <Menu.Popup className={`w-48 ${menuPopupClass}`}>
                  <Menu.Item className={`${menuItemClass} text-destructive`} onClick={() => setRemoving(true)}>
                    <Trash size={18} aria-hidden="true" />
                    Remove plan
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        )}
      </header>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12">
        <div>
          {events.length > 0 ? (
            <PlanTimeline events={events} destinations={destinations} onRemoveEvent={editablePlan ? removeEvent : undefined} />
          ) : (
            <p className="text-body text-muted-foreground">
              {plan.eventCount > 0 ? "Event details are unavailable." : "No events yet."}
            </p>
          )}
          <span role="status" className="sr-only">{announcement}</span>
        </div>
        {month && (
          <aside aria-label="Calendar" className="hidden lg:block">
            <div className="sticky top-20">
              <EventCalendar
                month={month}
                events={events}
                destinations={destinations}
                planControls={editablePlan ? { activePlan: editablePlan, onToggle: removeEvent } : undefined}
              />
            </div>
          </aside>
        )}
      </div>

      {onRemix && (
        <NewPlanDialog
          open={remixing}
          onOpenChange={setRemixing}
          initial={{ name: plan.name, color: planAccent(plan), events }}
          onCreate={(made) => {
            onRemix(made)
            onClose()
          }}
        />
      )}
      {onInvitedChange && (
        <PlanInviteDialog open={inviting} onOpenChange={setInviting} invited={people} onInvitedChange={onInvitedChange} joinCode={plan.joinCode} onNewCode={onNewCode} />
      )}
      {onRemove && (
        <Dialog.Root open={removing} onOpenChange={setRemoving}>
          <DialogSheet>
            <Dialog.Title className="text-title-body">Remove this plan?</Dialog.Title>
            <Dialog.Description className="mt-2 text-body text-muted-foreground">
              {plan.name} will be gone from your plans. This can’t be undone.
            </Dialog.Description>
            <div className="mt-6 flex gap-2">
              <Dialog.Close render={<Button type="button" variant="outline" size="lg" className="flex-1" />}>Cancel</Dialog.Close>
              <Button type="button" variant="destructive" size="lg" className="flex-1" onClick={onRemove}>Remove plan</Button>
            </div>
          </DialogSheet>
        </Dialog.Root>
      )}
    </>
  )
}
