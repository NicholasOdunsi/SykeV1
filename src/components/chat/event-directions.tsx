"use client"

import dynamic from "next/dynamic"
import { MapFrame } from "@/components/chat/map-frame"
import { cn } from "@/lib/utils"

export type EventDirectionsData = {
  event: { title: string; posterSrc: string }
  origin: { lat: number; lng: number }
  destination: { lat: number; lng: number; name: string }
  minutes: number
  arriveAround: string
  /** Road geometry as [lng, lat] pairs, origin to destination. */
  route: readonly (readonly [number, number])[]
}

// Mapbox GL touches `window`, so the canvas only loads in the browser.
const EventDirectionsCanvas = dynamic(() => import("@/components/chat/event-directions-canvas"), {
  ssr: false,
  loading: () => <div className="size-full bg-g30" />,
})

function ArrivalCard({ directions, expanded }: { directions: EventDirectionsData; expanded: boolean }) {
  return (
    <div
      className={cn(
        "absolute z-10 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-lg bg-background p-2 pe-4 shadow-md",
        // Sits a little inside the map's edge, never against it.
        expanded ? "start-4 bottom-4" : "start-[calc(var(--map-inset)+0.75rem)] bottom-[calc(var(--map-inset)+0.75rem)] max-w-[calc(100%-var(--map-inset)*2-1.5rem)]",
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

/** The route to an event, with the trip time over the bottom of the map. */
export function EventDirections({ directions }: { directions: EventDirectionsData }) {
  return (
    <MapFrame
      slot="event-directions"
      label={`Directions to ${directions.destination.name}`}
      map={(expanded) => <EventDirectionsCanvas directions={directions} expanded={expanded} />}
      overlay={(expanded) => <ArrivalCard directions={directions} expanded={expanded} />}
    />
  )
}
