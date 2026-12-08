"use client"

import { useMemo, useState } from "react"
import { FormatTabs } from "@/components/submit/format-tabs"
import { SubmitSuccess } from "@/components/submit/submit-success"
import { Button } from "@/components/ui/button"
import { useSubmissionDraft } from "@/hooks/use-submission-draft"
import type { EventSubmission } from "@/lib/schemas"
import { submitEvent } from "@/lib/submit-event"
import { mergeSubmission } from "@/lib/submission"

type SubmitStatus = "idle" | "sending" | "error"

/**
 * The submit-an-event screen. People add one event in as many formats as they have (posters, text, a CSV, a
 * link, JSON) and send it with one button; a thank-you opens once it's received. Details that disagree
 * across sources are left for review rather than asked about here. Submitting is stubbed until there is a
 * backend (`submitEvent`).
 */
export function SubmitEvent() {
  const draft = useSubmissionDraft()
  const { items, errors } = draft
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [thanksOpen, setThanksOpen] = useState(false)
  // Bumped after a submit so the tabs remount on Images, like a fresh page.
  const [round, setRound] = useState(0)
  const fields = useMemo(() => mergeSubmission(items, {}), [items])
  const canSubmit = items.length > 0 && status !== "sending"

  async function submit() {
    const submission: EventSubmission = {
      fields: Object.fromEntries(fields.flatMap((f) => (f.picked ? [[f.key, f.picked]] : []))),
      sources: items.map(({ format, name }) => ({ format, name })),
    }
    setStatus("sending")
    try {
      await submitEvent(submission)
      draft.reset()
      setRound((n) => n + 1)
      setStatus("idle")
      window.scrollTo({ top: 0 })
      setThanksOpen(true)
    } catch {
      setStatus("error")
    }
  }

  return (
    // Moves over with the sidebar (AppShell's --sidebar-w). The top padding clears the sidebar's menu button.
    <div className="lg:ps-(--sidebar-w) motion-safe:transition-[padding-inline-start] motion-safe:duration-300 motion-safe:ease-(--ease-drawer)">
      <main className="mx-auto w-full max-w-180 px-4 pt-20 pb-28 sm:px-8 sm:pb-16 lg:pt-12">
        <h1 className="text-title-subsection sm:text-title-screen">Submit your event</h1>
        <p className="mt-1 max-w-prose text-body text-muted-foreground sm:text-body-lg">
          Add a poster, caption, link, CSV or JSON for your event.
        </p>
        <div className="mt-6">
          <FormatTabs key={round} items={items} errors={errors} actions={draft} />
        </div>
        {/* Docked to the bottom on phones so Submit stays in reach under a long list; inline from sm up. */}
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-end gap-3 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0">
          {status === "error" && (
            <p role="alert" className="min-w-0 flex-1 text-body text-muted-foreground sm:flex-none">
              Couldn&apos;t submit. Try again.
            </p>
          )}
          <Button type="button" size="lg" disabled={!canSubmit} onClick={submit}>
            Submit event
          </Button>
        </div>
        <SubmitSuccess open={thanksOpen} onOpenChange={setThanksOpen} />
      </main>
    </div>
  )
}
