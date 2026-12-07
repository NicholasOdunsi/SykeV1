import { DropZone } from "@/components/submit/drop-zone"
import { ImageGrid } from "@/components/submit/image-grid"
import { ItemList } from "@/components/submit/item-list"
import { LinkEntry } from "@/components/submit/link-entry"
import { TextComposer } from "@/components/submit/text-composer"
import type { SubmissionFormat, SubmissionItem } from "@/lib/schemas"

export type FormatActions = {
  addFiles: (format: "image" | "csv" | "json", files: File[]) => void
  addText: (text: string) => void
  addLink: (link: string) => void
  remove: (id: string) => void
}

/**
 * What one tab shows: the empty drop area, or only what was added in that format. Text and link keep their
 * field on screen because there is always another one to add.
 */
export function FormatPanel({ format, items, error, actions }: { format: SubmissionFormat; items: readonly SubmissionItem[]; error?: string; actions: FormatActions }) {
  let body
  if (format === "image") {
    body = items.length === 0 ? <DropZone format="image" onFiles={(files) => actions.addFiles("image", files)} /> : <ImageGrid items={items} onRemove={actions.remove} onFiles={(files) => actions.addFiles("image", files)} />
  } else if (format === "text") {
    body = (
      <>
        <TextComposer onAdd={actions.addText} />
        <ItemList items={items} onRemove={actions.remove} className="mt-4" />
      </>
    )
  } else if (format === "url") {
    body = (
      <>
        <LinkEntry onAdd={actions.addLink} />
        <ItemList items={items} onRemove={actions.remove} className="mt-4" />
      </>
    )
  } else {
    const onFiles = (files: File[]) => actions.addFiles(format, files)
    body =
      items.length === 0 ? (
        <DropZone format={format} onFiles={onFiles} />
      ) : (
        <>
          <ItemList items={items} onRemove={actions.remove} />
          <div className="mt-3">
            <DropZone format={format} variant="button" onFiles={onFiles} />
          </div>
        </>
      )
  }
  return (
    <>
      {body}
      {error && (
        <p role="alert" className="mt-3 text-body text-destructive">
          {error}
        </p>
      )}
    </>
  )
}
