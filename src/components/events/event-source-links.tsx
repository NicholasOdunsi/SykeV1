import { ArrowUpRight, GlobeSimple } from "@phosphor-icons/react/ssr"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { EventSource } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/**
 * Displays references as compact links or full rows with their descriptions.
 * Each opens in a new tab so the user keeps their place in chat.
 */
export function EventSourceLinks({ sources, layout = "compact" }: {
  sources: readonly EventSource[]
  layout?: "compact" | "rows"
}) {
  if (sources.length === 0) return null
  const rows = layout === "rows"

  return (
    <ul data-slot="event-source-links" aria-label="References" className={rows ? "divide-y divide-input" : "flex min-w-0 flex-wrap gap-1.5"}>
      {sources.map(({ label, href, iconSrc, description }) => {
        const domain = rows ? URL.parse(href)?.hostname : undefined
        return (
          <li key={href} className="min-w-0 max-w-full">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "min-w-0 max-w-full items-center rounded-lg text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                rows
                  ? "grid grid-cols-[26px_minmax(0,1fr)_16px] gap-2.5 px-1 py-2 hover:bg-border"
                  : "inline-flex gap-1.5 border border-border bg-background px-2 py-1 text-xs transition-surface hover:bg-muted",
              )}
            >
              <Avatar className={rows ? "size-6 bg-background" : "size-4"} aria-hidden="true">
                {iconSrc && <AvatarImage src={iconSrc} alt="" />}
                <AvatarFallback><GlobeSimple size={12} /></AvatarFallback>
              </Avatar>
              {rows ? (
                <>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="block text-body-bold">{label}</span>
                    <span className="block text-xs text-muted-foreground">{[description, domain].filter(Boolean).join(" · ")}</span>
                  </span>
                  <ArrowUpRight size={16} className="text-ring" aria-hidden="true" />
                </>
              ) : <span className="min-w-0 truncate" title={label}>{label}</span>}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
