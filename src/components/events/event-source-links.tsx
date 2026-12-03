import { GlobeSimple } from "@phosphor-icons/react/ssr"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { EventSource } from "@/lib/schemas"

/**
 * Displays individual references as compact links with their site icons.
 * Each opens in a new tab so the user keeps their place in chat.
 */
export function EventSourceLinks({ sources }: { sources: readonly EventSource[] }) {
  if (sources.length === 0) return null

  return (
    <ul data-slot="event-source-links" aria-label="References" className="flex min-w-0 flex-wrap gap-1.5">
      {sources.map(({ label, href, iconSrc }) => (
        <li key={href} className="min-w-0 max-w-full">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-border bg-background px-2 py-1 text-xs text-foreground outline-none transition-surface hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Avatar className="size-4" aria-hidden="true">
              {iconSrc && <AvatarImage src={iconSrc} alt="" />}
              <AvatarFallback><GlobeSimple size={12} /></AvatarFallback>
            </Avatar>
            <span className="min-w-0 truncate" title={label}>{label}</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
