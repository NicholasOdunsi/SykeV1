"use client"

import { useRef, useState, type DragEvent } from "react"
import { UploadSimple } from "@phosphor-icons/react"
import { FORMAT_ICONS } from "@/components/submit/format-icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type FileFormat = "image" | "csv" | "json"

const COPY: Record<FileFormat, { hint: string; button: string; more: string; accept: string; multiple: boolean }> = {
  image: { hint: "Drop images or choose files", button: "Choose images", more: "Add another image", accept: "image/png,image/jpeg,image/webp", multiple: true },
  csv: { hint: "Drop a CSV or choose a file", button: "Choose a CSV", more: "Add another CSV", accept: ".csv,text/csv", multiple: false },
  json: { hint: "Drop a JSON file or choose one", button: "Choose JSON", more: "Add another JSON", accept: ".json,application/json", multiple: false },
}

/**
 * Takes files by drop or by the system picker. "zone" is the empty state (a dashed area with one line and a
 * button), "button" is the small add-another under a list, "tile" is the add square at the end of an image grid.
 */
export function DropZone({
  format,
  variant = "zone",
  onFiles,
}: {
  format: FileFormat
  variant?: "zone" | "button" | "tile"
  onFiles: (files: File[]) => void
}) {
  const copy = COPY[format]
  const Icon = FORMAT_ICONS[format]
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const take = (list: FileList | null) => {
    const files = list ? [...list] : []
    if (files.length > 0) onFiles(copy.multiple ? files : files.slice(0, 1))
  }
  const open = () => input.current?.click()
  const picker = (
    <input
      ref={input}
      type="file"
      hidden
      accept={copy.accept}
      multiple={copy.multiple}
      aria-label={copy.button}
      onChange={(event) => {
        take(event.target.files)
        event.target.value = ""
      }}
    />
  )

  if (variant === "button") {
    return (
      <>
        <Button type="button" variant="outline" size="sm" onClick={open}>
          <UploadSimple aria-hidden="true" />
          {copy.more}
        </Button>
        {picker}
      </>
    )
  }

  if (variant === "tile") {
    return (
      <>
        <button
          type="button"
          onClick={open}
          aria-label={copy.more}
          className="grid aspect-4/5 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-border text-muted-foreground outline-none transition-surface hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 sm:w-29"
        >
          <UploadSimple size={20} aria-hidden="true" />
        </button>
        {picker}
      </>
    )
  }

  const over = (event: DragEvent) => {
    event.preventDefault()
    setDragging(true)
  }
  return (
    <div
      onDragEnter={over}
      onDragOver={over}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        take(event.dataTransfer.files)
      }}
      className={cn(
        "flex min-h-40 flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border p-6 text-center transition-surface",
        dragging && "bg-muted",
      )}
    >
      <span className="grid size-10 place-items-center rounded-lg bg-muted text-muted-foreground">
        <Icon size={20} aria-hidden="true" />
      </span>
      <p className="text-body text-foreground">{copy.hint}</p>
      <Button type="button" size="sm" onClick={open}>
        {copy.button}
      </Button>
      {picker}
    </div>
  )
}
