import Image from "next/image"
import { X } from "@phosphor-icons/react/ssr"
import { DropZone } from "@/components/submit/drop-zone"
import { Button } from "@/components/ui/button"
import type { SubmissionItem } from "@/lib/schemas"

/**
 * The images added so far as poster-shaped thumbnails with a remove button, ending in an add tile. Previews are
 * browser-only blob addresses, so Next's image optimiser is skipped.
 */
export function ImageGrid({
  items,
  onRemove,
  onFiles,
}: {
  items: readonly SubmissionItem[]
  onRemove: (id: string) => void
  onFiles: (files: File[]) => void
}) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:flex sm:flex-wrap">
      {items.map((item) => (
        <li key={item.id} className="min-w-0 sm:w-29">
          <div className="relative aspect-4/5 overflow-hidden rounded-lg bg-muted">
            {item.previewUrl && <Image src={item.previewUrl} alt="" fill unoptimized sizes="116px" className="object-cover" />}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.name}`}
              className="absolute end-1.5 top-1.5 size-7 bg-g900/60 text-g0 hover:bg-g900/80 dark:hover:bg-g900/80"
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <p title={item.name} className="mt-1.5 truncate text-xs text-muted-foreground">
            {item.name}
          </p>
        </li>
      ))}
      <li className="min-w-0 sm:w-29">
        <DropZone format="image" variant="tile" onFiles={onFiles} />
      </li>
    </ul>
  )
}
