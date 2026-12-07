"use client"

import Image from "next/image"
import { Image as ImageIcon } from "@phosphor-icons/react"
import { SummaryRow } from "@/components/submit/summary-row"
import type { SubmissionField, SubmissionItem } from "@/lib/schemas"
import type { MergedField } from "@/lib/submission"

/**
 * "Your event so far": what the sources add up to, a count of the details found, and one row
 * per detail. Only reads what the files and text actually say. Posters can't be read in the browser, so
 * they are counted and previewed, and the note says their details come after submitting.
 */
export function EventSummary({
  fields,
  items,
  onChoose,
}: {
  fields: readonly MergedField[]
  items: readonly SubmissionItem[]
  onChoose: (field: SubmissionField, value: string) => void
}) {
  const filled = fields.filter((f) => f.picked !== undefined).length
  const formats = new Set(items.map((item) => item.format)).size
  const images = items.filter((item) => item.format === "image")
  const preview = images.find((item) => item.previewUrl)?.previewUrl
  const title = fields.find((f) => f.key === "title")?.picked

  return (
    <div>
      <div className="flex items-center gap-3.5 border-b border-border pb-3.5">
        <div className="relative grid h-[4.5rem] w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-background text-muted-foreground">
          {preview ? <Image src={preview} alt="" fill unoptimized sizes="56px" className="object-cover" /> : <ImageIcon size={20} aria-hidden="true" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Your event so far</p>
          <p className="truncate text-title-body">{title ?? "Nothing yet"}</p>
          <p className="text-body text-muted-foreground">
            {items.length === 0 ? "Add a format to begin" : `${formats} format${formats > 1 ? "s" : ""} · ${filled} of ${fields.length} details`}
          </p>
        </div>
      </div>
      <div>
        {fields.map((field) => (
          <SummaryRow key={field.key} field={field} onChoose={(value) => onChoose(field.key, value)} />
        ))}
      </div>
      {images.length > 0 && (
        <p className="mt-2 text-body text-muted-foreground">
          {images.length === 1 ? "1 image attached." : `${images.length} images attached.`} We read posters after you submit.
        </p>
      )}
    </div>
  )
}
