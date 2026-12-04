import { EventPoster } from "@/components/events/event-poster"
import { posterObjectPosition } from "@/lib/poster"
import type { PlanDiscovery, PlanSummary } from "@/lib/schemas"

/**
 * A plan by someone else: its first three posters side by side in one rounded frame, with the name and
 * "By curator · N events" beneath. No follow counts: the posters are what sells the plan. Every poster gets the
 * same room; a banner is cropped to its right side, so the artist and the date still show.
 */
export function PlanFrame({ plan }: { plan: PlanSummary | PlanDiscovery }) {
  const events = plan.events ?? []
  // Real artwork first; an event without any fills the rest with its own generated colour tile.
  const tiles = [...events].sort((a, b) => Number(Boolean(b.posterSrc)) - Number(Boolean(a.posterSrc))).slice(0, 3)
  const curator = "creator" in plan ? plan.creator : "you"
  const count = `${plan.eventCount} ${plan.eventCount === 1 ? "event" : "events"}`

  return (
    <div data-slot="plan-frame" className="flex flex-1 flex-col gap-1.5 text-foreground">
      <div aria-hidden="true" className="flex aspect-[5/2] gap-0.5 sm:aspect-video overflow-hidden rounded-lg bg-muted">
        {tiles.map((event) => (
          <div key={`${event.date}-${event.title}`} className="h-full min-w-0 flex-1">
            <EventPoster
              title={event.title}
              src={event.posterSrc}
              width={360}
              height={320}
              className="size-full object-cover"
              style={{ objectPosition: posterObjectPosition(event.posterAspect) }}
            />
          </div>
        ))}
      </div>
      <div className="min-w-0">
        <h3 title={plan.name} className="truncate text-body-bold">{plan.name}</h3>
        <p className="truncate text-xs text-muted-foreground">By {curator} · {count}</p>
      </div>
    </div>
  )
}
