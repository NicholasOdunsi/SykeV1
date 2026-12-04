"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Dialog } from "@base-ui/react/dialog"
import { CaretLeft, CaretRight, DownloadSimple, Export, X } from "@phosphor-icons/react"
import { Button, buttonVariants } from "@/components/ui/button"
import { DialogSheet } from "@/components/ui/dialog-sheet"
import { renderPlanShareImage } from "@/lib/plan-share-image"
import { planShareCode, planSharePages, planSharePosterSize } from "@/lib/plan-share-pages"
import type { PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

type PreparedPoster = { file: File; url: string }

function PlanSharePreview({ plan }: { plan: PlanSummary }) {
  const pages = useMemo(() => planSharePages(plan.events ?? []), [plan.events])
  const size = planSharePosterSize(plan.events?.length ?? 0)
  const [index, setIndex] = useState(0)
  const [posters, setPosters] = useState<PreparedPoster[]>([])
  const [feedback, setFeedback] = useState("")
  const [sharing, setSharing] = useState(false)
  const code = planShareCode(plan)
  const codeDescription = code ? ` Use code ${code} on Syke.` : ""

  useEffect(() => {
    let cancelled = false
    let prepared: PreparedPoster[] = []

    void Promise.all(pages.map((events, page) => renderPlanShareImage(plan, events, page, pages.length)))
      .then((files) => {
        if (cancelled) return
        prepared = files.map((file) => ({ file, url: URL.createObjectURL(file) }))
        setPosters(prepared)
      })
      .catch(() => { if (!cancelled) setFeedback("Couldn’t create the poster. Close and reopen Share plan to try again.") })

    return () => {
      cancelled = true
      prepared.forEach(({ url }) => URL.revokeObjectURL(url))
    }
  }, [pages, plan])

  const poster = posters[index]
  const files = posters.map(({ file }) => file)
  const canShare = (images: File[]) => typeof navigator.share === "function" && navigator.canShare?.({ files: images })
  const shareFiles = poster && (canShare(files) ? files : canShare([poster.file]) ? [poster.file] : [])
  const nativeShare = Boolean(shareFiles?.length)

  async function shareImages() {
    if (!shareFiles?.length) return
    setSharing(true)
    setFeedback("")
    try {
      await navigator.share({ files: shareFiles })
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        setFeedback("Couldn’t open sharing. You can download the image instead.")
      }
    } finally {
      setSharing(false)
    }
  }

  if (pages.length === 0) {
    return <p className="py-6 text-body text-muted-foreground">{plan.eventCount ? "Event details are unavailable." : "Add an event to make a shareable poster."}</p>
  }

  return (
    <>
      <figure className={cn("mx-auto", size.featured ? "w-[min(100%,45.5dvh)]" : "w-[min(100%,32dvh)]")}>
        {poster ? (
          <Image
            src={poster.url}
            alt={`${plan.name}. ${pages[index].map(({ title }) => title).join(". ")}.${codeDescription}`}
            width={size.width}
            height={size.height}
            unoptimized
            className="h-auto w-full rounded-lg"
          />
        ) : (
          <div style={{ aspectRatio: `${size.width} / ${size.height}` }} className="grid place-items-center rounded-lg bg-muted px-3 text-center text-body text-muted-foreground">
            {!feedback && <span role="status">Preparing poster…</span>}
          </div>
        )}
      </figure>
      {pages.length > 1 && (
        <nav aria-label="Poster pages" className="mt-2 flex items-center justify-center gap-3">
          <Button type="button" variant="ghost" size="icon" aria-label="Previous poster" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            <CaretLeft aria-hidden="true" />
          </Button>
          <span aria-live="polite" className="text-body tabular-nums">{index + 1} of {pages.length}</span>
          <Button type="button" variant="ghost" size="icon" aria-label="Next poster" disabled={index === pages.length - 1} onClick={() => setIndex(index + 1)}>
            <CaretRight aria-hidden="true" />
          </Button>
        </nav>
      )}
      {poster && (
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={poster.url} download={poster.file.name} className={cn(buttonVariants({ variant: nativeShare ? "outline" : "default", size: "lg" }), "flex-1")}>
            <DownloadSimple aria-hidden="true" />
            {pages.length > 1 ? "Download this image" : "Download image"}
          </a>
          {nativeShare && (
            <Button type="button" size="lg" className="flex-1" disabled={sharing} onClick={() => void shareImages()}>
              <Export aria-hidden="true" />
              {shareFiles && shareFiles.length > 1 ? "Share all images" : "Share image"}
            </Button>
          )}
        </div>
      )}
      {feedback && <p role="status" className="mt-2 text-body text-muted-foreground">{feedback}</p>}
    </>
  )
}

/** Opens the ticket-cut poster preview and image actions for a saved plan. */
export function PlanShareButton({ plan }: { plan: PlanSummary }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger render={<Button type="button" variant="ghost" size="icon" aria-label="Share plan" title="Share plan" />}>
        <Export aria-hidden="true" />
      </Dialog.Trigger>
      <DialogSheet>
        <div className="mb-3 flex items-center justify-between gap-3">
          <Dialog.Title className="text-title-body">Share plan</Dialog.Title>
          <Dialog.Close render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close share" />}>
            <X aria-hidden="true" />
          </Dialog.Close>
        </div>
        <Dialog.Description className="sr-only">Preview and share your plan as a ticket-cut poster.</Dialog.Description>
        {open && <PlanSharePreview key={plan.id} plan={plan} />}
      </DialogSheet>
    </Dialog.Root>
  )
}
