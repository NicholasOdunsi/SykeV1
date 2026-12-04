import type { CSSProperties, ReactNode } from "react"
import { Ticket } from "@phosphor-icons/react/ssr"
import { EventPoster } from "@/components/events/event-poster"
import { colorFor, posterFallbackColors } from "@/components/events/poster-fallback"
import { posterObjectPosition } from "@/lib/poster"
import type { PlanDiscovery, PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/** Each category gets its own tint, so the covers tell plans apart at a glance. */
const accents = {
  Weekend: posterFallbackColors[4],
  Nightlife: posterFallbackColors[2],
  "Day events": posterFallbackColors[0],
  Culture: posterFallbackColors[1],
  "Live music": posterFallbackColors[3],
}

/** The tint a plan's cover carries: the colour the person picked, else its category's, else one from its name. */
export function planAccent(plan: PlanSummary | PlanDiscovery) {
  return plan.color ?? (plan.category ? accents[plan.category] : colorFor(plan.name))
}

/** Where each poster sits in the fan, by how many there are. Every poster runs past the card's bottom edge, the middle one least. */
const fan = [
  [],
  ["start-1/2 top-[20%] w-[37%] -translate-x-1/2"],
  ["start-[14%] top-[32%] -rotate-6", "end-[14%] top-[20%] rotate-5"],
  ["start-[5%] top-[30%] -rotate-6", "start-[33.5%] top-[20%] z-10", "end-[5%] top-[30%] rotate-6"],
]

/**
 * The plan cover: the plan's name and how many events it has (or who curated it), with the first posters
 * fanned out under them and cropped by the card. The cover carries the colour the person picked, or else
 * the plan's category tint. With a `footer` (an action like Get ticket on an event) the cover sits inside
 * the normal grey that houses result cards, and the action goes under it on that grey. An event with no
 * poster gets its own generated tile, never another event's artwork.
 */
export function PlanBanner({ plan, footer }: { plan: PlanSummary | PlanDiscovery; footer?: ReactNode }) {
  const events = plan.events ?? []
  // Real artwork first, so the fan shows posters before it shows generated tiles.
  const shown = [...events].sort((a, b) => Number(Boolean(b.posterSrc)) - Number(Boolean(a.posterSrc))).slice(0, 3)
  const positions = fan[shown.length]
  const accent = planAccent(plan)
  const count = `${plan.eventCount} ${plan.eventCount === 1 ? "event" : "events"}`
  const subtitle = "creator" in plan ? `By ${plan.creator} · ${count}` : count

  const cover = (
    <div
      className="@container flex flex-1 flex-col overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--plan-accent)_16%,var(--color-muted))] text-foreground"
      style={{ "--plan-accent": accent } as CSSProperties}
    >
      <header className="px-3 pt-3">
        <h3 title={plan.name} className="truncate text-body-bold">{plan.name}</h3>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>
      </header>
      <div aria-hidden="true" className="relative mt-auto h-[40cqw] min-h-28 overflow-hidden">
        {shown.length === 0 ? (
          <div className="grid h-full content-center justify-items-center gap-1.5 text-xs text-muted-foreground">
            <Ticket size={24} weight="thin" aria-hidden="true" />
            No events yet
          </div>
        ) : shown.map((event, index) => (
          <EventPoster
            key={`${event.date}-${event.title}`}
            title={event.title}
            src={event.posterSrc}
            width={200}
            height={250}
            className={cn(
              "absolute aspect-[4/5] h-auto w-[33%] rounded-inner object-cover shadow-md",
              positions[index],
            )}
            style={{ objectPosition: posterObjectPosition(event.posterAspect) }}
          />
        ))}
      </div>
    </div>
  )

  if (!footer) return <div data-slot="plan-banner" className="flex flex-1 flex-col">{cover}</div>

  return (
    <div data-slot="plan-banner" className="@container flex flex-1 flex-col rounded-lg bg-muted p-3">
      {cover}
      <div className="relative z-30 mt-3">{footer}</div>
    </div>
  )
}
