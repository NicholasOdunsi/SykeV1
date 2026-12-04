"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import type { EventPlanControls } from "@/components/events/event-plan-button"
import { EventMapCards, EventMapPanel } from "@/components/maps/event-map-list"
import { MapFrame } from "@/components/maps/map-frame"
import type { EventMapPin } from "@/lib/schemas"

// Mapbox GL touches `window`, so the canvas only loads in the browser.
const EventMapCanvas = dynamic(() => import("@/components/maps/event-map-canvas"), {
  ssr: false,
  loading: () => <div className="size-full bg-g30" />,
})

/** Shows an interactive event map with save actions on its expanded event cards. */
export function EventMap({ pins, label = "Events map", planControls }: {
  pins: readonly EventMapPin[]
  label?: string
  planControls?: EventPlanControls
}) {
  const [activeTitle, setActiveTitle] = useState<string | null>(null)

  if (pins.length === 0) return null

  return (
    <MapFrame
      slot="event-map"
      label={label}
      // Keep the Mapbox logo, attribution and zoom buttons clear of the mobile card strip and the composer.
      expandedMapClassName="max-md:[&_.mapboxgl-ctrl-bottom-left]:mb-[calc(var(--composer-h,0px)+7rem)] max-md:[&_.mapboxgl-ctrl-bottom-right]:mb-[calc(var(--composer-h,0px)+7rem)]"
      map={(expanded) => <EventMapCanvas pins={pins} expanded={expanded} activeTitle={activeTitle} onSelect={setActiveTitle} />}
      overlay={(expanded) =>
        expanded && (
          <>
            <EventMapPanel pins={pins} activeTitle={activeTitle} onSelect={setActiveTitle} planControls={planControls} />
            <EventMapCards pins={pins} activeTitle={activeTitle} onSelect={setActiveTitle} planControls={planControls} />
          </>
        )
      }
    />
  )
}
