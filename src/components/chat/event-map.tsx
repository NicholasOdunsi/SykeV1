"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { EventMapCards, EventMapPanel } from "@/components/chat/event-map-list"
import { MapFrame } from "@/components/chat/map-frame"

export type EventMapPin = {
  title: string
  posterSrc: string
  venue: string
  date: string
  priceLabel: string
  ticketHref: string
  lat: number
  lng: number
}

// Mapbox GL touches `window`, so the canvas only loads in the browser.
const EventMapCanvas = dynamic(() => import("@/components/chat/event-map-canvas"), {
  ssr: false,
  loading: () => <div className="size-full bg-g30" />,
})

export function EventMap({ pins, label = "Events map" }: { pins: readonly EventMapPin[]; label?: string }) {
  const [activeTitle, setActiveTitle] = useState<string | null>(null)

  if (pins.length === 0) return null

  return (
    <MapFrame
      slot="event-map"
      label={label}
      // Keep the Mapbox logo, attribution and zoom buttons clear of the mobile card strip.
      expandedMapClassName="max-md:[&_.mapboxgl-ctrl-bottom-left]:mb-28 max-md:[&_.mapboxgl-ctrl-bottom-right]:mb-28"
      map={(expanded) => <EventMapCanvas pins={pins} expanded={expanded} activeTitle={activeTitle} onSelect={setActiveTitle} />}
      overlay={(expanded) =>
        expanded && (
          <>
            <EventMapPanel pins={pins} activeTitle={activeTitle} onSelect={setActiveTitle} />
            <EventMapCards pins={pins} activeTitle={activeTitle} onSelect={setActiveTitle} />
          </>
        )
      }
    />
  )
}
