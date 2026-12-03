import type { CSSProperties } from "react"
import { EventPoster } from "@/components/events/event-poster"
import { posterFallbackColors } from "@/components/events/poster-fallback"
import type { PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const accents = {
  Weekend: posterFallbackColors[4],
  Nightlife: posterFallbackColors[3],
  "Day events": posterFallbackColors[0],
  Culture: posterFallbackColors[1],
  "Live music": posterFallbackColors[2],
}

/** The My plans cover, with three edge-to-edge panels and the name over the center. */
export function PlanBanner({ plan }: { plan: PlanSummary }) {
  const artwork = plan.events?.filter((event) => event.posterSrc).slice(0, 3) ?? []
  const panels = artwork.length === 3 ? artwork : [artwork[0], undefined, artwork[1]]
  const accent = plan.category ? accents[plan.category] : posterFallbackColors[2]

  return (
    <div
      data-slot="plan-banner"
      className="grid aspect-[8/5] grid-cols-[1fr_1.35fr_1fr] overflow-hidden rounded-lg bg-g900"
      style={{ "--plan-accent": accent } as CSSProperties}
    >
      {panels.map((event, index) => (
        <div
          data-slot="plan-banner-panel"
          key={index}
          className={cn(
            "relative isolate min-w-0 overflow-hidden",
            index === 1 && "grid place-items-center px-2 text-center",
          )}
        >
          {event ? (
            <EventPoster
              title={event.title}
              src={event.posterSrc}
              width={160}
              height={240}
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--plan-accent),var(--color-g900)_82%)]",
                index === 0 && "rotate-180",
                index === 2 && "scale-x-[-1]",
              )}
            />
          )}
          {index === 1 && (
            <>
              <span aria-hidden="true" className="absolute inset-0 bg-[color-mix(in_srgb,var(--plan-accent)_28%,var(--color-g900)_72%)] opacity-90" />
              <h2 title={plan.name} className="relative z-10 line-clamp-3 text-balance text-body-bold text-g0 [overflow-wrap:anywhere] @[300px]:text-body-lg-bold">
                {plan.name}
              </h2>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
