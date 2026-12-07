"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import Link from "next/link"
import { ArrowLeft } from "@phosphor-icons/react"
import { EventSummary } from "@/components/submit/event-summary"
import { FormatTabs } from "@/components/submit/format-tabs"
import { SubmitActions, type SubmitStatus } from "@/components/submit/submit-actions"
import { SummarySheet } from "@/components/submit/summary-sheet"
import { Button, buttonVariants } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { useSubmissionDraft } from "@/hooks/use-submission-draft"
import type { EventSubmission } from "@/lib/schemas"
import { submitEvent } from "@/lib/submit-event"
import { mergeSubmission } from "@/lib/submission"

/**
 * The submit-an-event screen. People add one event in as many formats as they have (posters, text, a CSV, a
 * link, JSON) and watch them merge into one listing. Wide screens keep "your event so far" beside the form;
 * phones dock it as a bar that opens a sheet. A submit clears the form and says so in a toast. Submitting is stubbed until there is a backend (`submitEvent`).
 */
export function SubmitEvent() {
  const draft = useSubmissionDraft()
  const { items, choices, errors } = draft
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [sheetOpen, setSheetOpen] = useState(false)
  // Bumped after a submit so the tabs remount on Images, like a fresh page.
  const [round, setRound] = useState(0)
  const fields = useMemo(() => mergeSubmission(items, choices), [items, choices])

  const open = fields.filter((f) => f.conflict).length
  const filled = fields.filter((f) => f.picked !== undefined).length
  const canSubmit = items.length > 0 && open === 0
  const note = open > 0 ? `Resolve ${open} conflict${open > 1 ? "s" : ""} to submit` : items.length > 0 ? "Missing details can be added later" : "Add at least one format"
  const title = fields.find((f) => f.key === "title")?.picked ?? "Nothing yet"
  const formats = new Set(items.map((item) => item.format)).size

  async function submit() {
    const submission: EventSubmission = {
      fields: Object.fromEntries(fields.flatMap((f) => (f.picked ? [[f.key, f.picked]] : []))),
      sources: items.map(({ format, name }) => ({ format, name })),
    }
    setStatus("sending")
    try {
      await submitEvent(submission)
      draft.reset()
      setSheetOpen(false)
      setRound((n) => n + 1)
      setStatus("idle")
      window.scrollTo({ top: 0 })
      toast.success("Event received", { description: "It's on its way to indexing." })
    } catch {
      setStatus("error")
    }
  }


  const actions = <SubmitActions note={note} canSubmit={canSubmit} status={status} onSubmit={submit} />
  const summary = <EventSummary fields={fields} items={items} onChoose={draft.choose} />

  return (
    <main className="mx-auto w-full max-w-295 px-4 pt-3 pb-32 sm:px-8 lg:pb-16">
      <header className="flex items-center gap-2 pb-6">
        <Link href="/" aria-label="Back to Syke" className={buttonVariants({ variant: "ghost", size: "icon", className: "-ms-2" })}>
          <ArrowLeft aria-hidden="true" />
        </Link>
        <span className="text-body-lg-bold">Syke</span>
      </header>
      <h1 className="text-title-subsection sm:text-title-screen">Submit your event</h1>
      <p className="mt-1 max-w-prose text-body text-muted-foreground sm:text-body-lg">
        Add a poster, caption, link, CSV or JSON for your event.
      </p>
      <div className="mt-6 grid items-start gap-9 lg:grid-cols-[minmax(0,1fr)_27.5rem]">
        <FormatTabs key={round} items={items} errors={errors} actions={draft} />
        <aside aria-label="Your event so far" className="sticky top-4 hidden rounded-lg bg-muted p-5 lg:block">
          {summary}
          <div className="mt-3">{actions}</div>
        </aside>
      </div>
      <Toaster position="top-center" />
      <SummarySheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title={title}
        subtitle={items.length === 0 ? "Add a format to begin" : `${formats} format${formats > 1 ? "s" : ""} · ${filled} of ${fields.length}`}
        needsChoice={open > 0}
        submit={
          <Button type="button" disabled={!canSubmit || status === "sending"} onClick={submit} className="h-11 shrink-0">
            Submit
          </Button>
        }
      >
        {summary}
        <div className="mt-3">{actions}</div>
      </SummarySheet>
    </main>
  )
}
