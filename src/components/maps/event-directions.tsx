"use client"

import dynamic from "next/dynamic"
import { MapFrame } from "@/components/maps/map-frame"
import type { EventDirectionsData } from "@/lib/schemas"
import { cn } from "@/lib/utils"

// Mapbox GL touches `window`, so the canvas only loads in the browser.
const EventDirectionsCanvas = dynamic(() => import("@/components/maps/event-directions-canvas"), {
  ssr: false,
  loading: () => <div className="size-full bg-g30" />,
})

function ArrivalCard({ directions, expanded }: { directions: EventDirectionsData; expanded: boolean }) {
  return (
    <div
      className={cn(
        "absolute z-10 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-lg bg-background p-2 pe-4 shadow-md",
        // Sits a little inside the map's edge, never against it. Full screen puts it at the top (the composer
        // owns the bottom there), short of the collapse button in the top corner; inline it stays at the bottom.
        expanded ? "start-4 top-4 max-w-[calc(100%-5rem)]" : "start-[calc(var(--map-inset)+0.75rem)] bottom-[calc(var(--map-inset)+0.75rem)] max-w-[calc(100%-var(--map-inset)*2-1.5rem)]",
      )}
    >
      <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg bg-muted">
        <span className="text-title-body leading-none">{directions.minutes}</span>
        <span className="mt-1 text-body leading-none text-muted-foreground">mins</span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-body-lg-bold">{directions.destination.name}</p>
        <p className="truncate text-body text-muted-foreground">Arrive around {directions.arriveAround}</p>
      </div>
    </div>
  )
}

/** The route to an event, with the trip time over the map: at the bottom, or the top once it's full screen. */
export function EventDirections({ directions }: { directions: EventDirectionsData }) {
  return (
    <MapFrame
      slot="event-directions"
      label={`Directions to ${directions.destination.name}`}
      // Keep the Mapbox logo and zoom buttons clear of the composer on a phone.
      expandedMapClassName="max-md:[&_.mapboxgl-ctrl-bottom-left]:mb-[var(--composer-h,0px)] max-md:[&_.mapboxgl-ctrl-bottom-right]:mb-[var(--composer-h,0px)]"
      map={(expanded) => <EventDirectionsCanvas directions={directions} expanded={expanded} />}
      overlay={(expanded) => <ArrivalCard directions={directions} expanded={expanded} />}
    />
  )
}
