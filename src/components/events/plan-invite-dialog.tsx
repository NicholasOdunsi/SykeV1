"use client"

import { useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { ArrowsClockwise, CaretLeft, Check, Copy, PaperPlaneTilt, X } from "@phosphor-icons/react"
import { PlanContributorAvatar } from "@/components/events/plan-contributor-avatar"
import { Button } from "@/components/ui/button"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { Input } from "@/components/ui/input"
import { formatJoinCode } from "@/lib/plan-code"
import { PlanContributorEmailSchema, type PlanCollaborator } from "@/lib/schemas"

const sameEmail = (left: string, right: string) => left.toLowerCase() === right.toLowerCase()

function InviteBody({ invited, onInvitedChange }: {
  invited: readonly PlanCollaborator[]
  onInvitedChange: (invited: PlanCollaborator[]) => void
}) {
  const [draft, setDraft] = useState("")
  const [error, setError] = useState(false)

  function add() {
    if (!draft.trim()) return
    const result = PlanContributorEmailSchema.safeParse(draft)
    if (!result.success) return setError(true)
    const email = result.data
    if (!invited.some((person) => sameEmail(person.email, email))) onInvitedChange([...invited, { email }])
    setDraft("")
    setError(false)
  }

  function remove(email: string) {
    onInvitedChange(invited.filter((entry) => !sameEmail(entry.email, email)))
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex gap-2">
          <Input
            type="email"
            inputMode="email"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setError(false)
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return
              event.preventDefault()
              add()
            }}
            placeholder="Email address"
            aria-label="Email address"
            aria-invalid={error}
            aria-describedby={error ? "invite-error" : undefined}
            enterKeyHint="done"
            autoComplete="off"
            autoCapitalize="none"
            autoFocus
          />
          <Button type="button" variant="secondary" size="icon" aria-label="Send invite" disabled={!draft.trim()} onClick={add} className="size-11 shrink-0">
            <PaperPlaneTilt aria-hidden="true" />
          </Button>
        </div>
        {error && <p id="invite-error" role="alert" className="mt-2 text-body text-destructive">Enter a valid email address.</p>}
      </div>

      {invited.length > 0 && (
        <div>
          <p className="mb-2 text-body-bold">Invited</p>
          <ul>
            {invited.map((person) => (
              <li key={person.email} className="flex min-h-10 items-center gap-2 text-body">
                <span aria-hidden="true"><PlanContributorAvatar contributor={person.email} /></span>
                <span title={person.email} className="min-w-0 flex-1 truncate">{person.email}</span>
                <button
                  type="button"
                  aria-label={`Remove ${person.email}`}
                  onClick={() => remove(person.email)}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/** The plan's join code: shown to copy and share, and replaceable if it got passed on too widely. */
function JoinCode({ code, onNewCode }: { code: string; onNewCode?: () => void }) {
  const [copied, setCopied] = useState(false)

  return (
    <div>
      <p className="mb-2 text-body-bold">Invite with a code</p>
      <div className="flex items-center gap-2 rounded-lg bg-muted py-2 ps-3 pe-2">
        <p aria-label={`Join code ${code.split("").join(" ")}`} className="flex-1 font-mono text-title-body tracking-widest">{formatJoinCode(code)}</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            void navigator.clipboard?.writeText(code).then(() => setCopied(true))
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Copied" : "Copy code"}
        </Button>
      </div>
      <p className="mt-2 text-body text-muted-foreground">Anyone with this code can join the plan.</p>
      {onNewCode && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-1 px-0 text-muted-foreground"
          onClick={() => {
            setCopied(false)
            onNewCode()
          }}
        >
          <ArrowsClockwise aria-hidden="true" />
          Make a new code
        </Button>
      )}
    </div>
  )
}

/**
 * A second sheet for inviting people by email: type one and send it. A plan that has a join code also
 * shows it here, to copy. The back button returns to the plan; whoever is invited is kept.
 */
export function PlanInviteDialog({ open, onOpenChange, invited, onInvitedChange, joinCode, onNewCode }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  invited: readonly PlanCollaborator[]
  onInvitedChange: (invited: PlanCollaborator[]) => void
  /** The plan's code, when it has one (a plan that is only being made doesn't yet). */
  joinCode?: string
  onNewCode?: () => void
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <DialogSheet>
        <div className="mb-5 flex items-center gap-1">
          <Dialog.Close render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Back" className="-ms-2" />}>
            <CaretLeft aria-hidden="true" />
          </Dialog.Close>
          <Dialog.Title className="text-title-body">Invite people</Dialog.Title>
        </div>
        <Dialog.Description className="sr-only">Add people to this plan by email.</Dialog.Description>
        <InviteBody invited={invited} onInvitedChange={onInvitedChange} />
        {joinCode && <div className="mt-5"><JoinCode code={joinCode} onNewCode={onNewCode} /></div>}
        <Dialog.Close render={<Button type="button" size="lg" className="mt-6 w-full" />}>Done</Dialog.Close>
      </DialogSheet>
    </Dialog.Root>
  )
}
