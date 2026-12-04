"use client"

import { useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { UserPlus, X } from "@phosphor-icons/react"
import { defaultPlanColor, PlanColorPicker } from "@/components/events/plan-color-picker"
import { PlanInviteDialog } from "@/components/events/plan-invite-dialog"
import { Button } from "@/components/ui/button"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { generateJoinCode } from "@/lib/plan-code"
import type { CalendarEvent, PlanCollaborator, PlanSummary } from "@/lib/schemas"

const MAX_NAME_LENGTH = 60

/** What the dialog starts with, when a plan is being remixed rather than made from nothing. */
export type PlanDraft = { name: string; color: string; events: readonly CalendarEvent[] }

function NewPlanForm({ initial, onCreate }: { initial?: PlanDraft; onCreate: (plan: PlanSummary) => void }) {
  const [name, setName] = useState(initial?.name ?? "")
  const [color, setColor] = useState(initial?.color ?? defaultPlanColor)
  const [isPrivate, setIsPrivate] = useState(false)
  const [invited, setInvited] = useState<PlanCollaborator[]>([])
  const [inviting, setInviting] = useState(false)
  const trimmed = name.trim()

  function create() {
    if (!trimmed) return
    onCreate({
      id: crypto.randomUUID(),
      name: trimmed,
      memberCount: 1 + invited.length,
      eventCount: initial?.events.length ?? 0,
      color,
      visibility: isPrivate ? "private" : "public",
      joinCode: generateJoinCode(),
      events: [...(initial?.events ?? [])],
      collaborators: invited,
    })
  }

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          create()
        }}
        className="space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <Dialog.Title className="text-title-body">New plan</Dialog.Title>
          <Dialog.Close render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close" />}>
            <X aria-hidden="true" />
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">Name your plan, pick a colour, choose who can see it and invite people.</Dialog.Description>

        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={MAX_NAME_LENGTH}
          placeholder="Plan name"
          aria-label="Plan name"
          autoComplete="off"
          autoFocus
          enterKeyHint="done"
        />

        <PlanColorPicker value={color} onValueChange={setColor} />

        <div className="flex items-center justify-between gap-4">
          <div>
            <label htmlFor="plan-private" className="block text-body-bold">Make this plan private</label>
            <p id="plan-private-note" className="text-body text-muted-foreground">Only collaborators can see it</p>
          </div>
          <Switch id="plan-private" checked={isPrivate} onCheckedChange={setIsPrivate} aria-describedby="plan-private-note" />
        </div>

        <button
          type="button"
          onClick={() => setInviting(true)}
          className="transition-press flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg text-start outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.99]"
        >
          <span>
            <span className="block text-body-bold">Group plan</span>
            <span className="block text-body text-muted-foreground">
              {invited.length > 0 ? `${invited.length} invited` : "Invite collaborators to join this plan"}
            </span>
          </span>
          <UserPlus size={24} aria-hidden="true" className="shrink-0" />
        </button>

        <Button type="submit" size="lg" className="w-full" disabled={!trimmed}>Create plan</Button>
      </form>
      <PlanInviteDialog open={inviting} onOpenChange={setInviting} invited={invited} onInvitedChange={setInvited} />
    </>
  )
}

/**
 * The New plan dialog: a name, a colour, public or private, and who to invite (a second sheet, by email).
 * That's all; events join the plan afterwards, from the chat. Content is unmounted on close, so the form
 * starts empty every time.
 */
export function NewPlanDialog({ open, onOpenChange, initial, onCreate }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Start filled in, for a remix: its name, colour and events carry over; people and privacy don't. */
  initial?: PlanDraft
  onCreate: (plan: PlanSummary) => void
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <DialogSheet>
        <NewPlanForm
          initial={initial}
          onCreate={(plan) => {
            onCreate(plan)
            onOpenChange(false)
          }}
        />
      </DialogSheet>
    </Dialog.Root>
  )
}
