import { X } from "@phosphor-icons/react/ssr"
import { FORMAT_ICONS } from "@/components/submit/format-icons"
import { Button } from "@/components/ui/button"
import type { SubmissionItem } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/** Added files, links and pasted text as plain rows with a divider. Pasted text folds to two lines. */
export function ItemList({ items, onRemove, className }: { items: readonly SubmissionItem[]; onRemove: (id: string) => void; className?: string }) {
  if (items.length === 0) return null
  return (
    <ul className={cn("border-t border-border", className)}>
      {items.map((item) => {
        const Icon = FORMAT_ICONS[item.format]
        return (
          <li key={item.id} className="flex items-center gap-3 border-b border-border py-3">
            <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            <p
              title={item.name}
              className={cn("min-w-0 flex-1 text-body-bold", item.format === "text" ? "line-clamp-2 [overflow-wrap:anywhere]" : "truncate")}
            >
              {item.name}
            </p>
            <Button type="button" variant="ghost" size="icon-sm" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}>
              <X aria-hidden="true" />
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
