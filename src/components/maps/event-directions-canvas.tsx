"use client"

import { useEffect, useRef } from "react"
import mapboxgl from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"
import { MAPBOX_TOKEN, MAP_EXPANSION_DURATION, MAP_STYLE } from "@/lib/map"
import { cssEaseFunction, prefersReducedMotion } from "@/lib/motion"
import { palette } from "@/lib/tokens/colors"
import type { EventDirectionsData } from "@/lib/schemas"

const ROUTE_SOURCE = "route"
// Mapbox paints outside CSS, so it takes the hex of palette G900 (checked against the CSS by tokens.test.ts).
const ROUTE_COLOR = palette[palette.length - 1].hex // G900, the last step

// Room left for the arrival card that sits over the bottom of the map.
function fitPadding(expanded: boolean): mapboxgl.PaddingOptions {
  return expanded ? { top: 96, bottom: 168, left: 96, right: 96 } : { top: 48, bottom: 112, left: 48, right: 48 }
}

function bearing(from: readonly number[], to: readonly number[]) {
  const rad = Math.PI / 180
  const dLng = (to[0] - from[0]) * rad
  const y = Math.sin(dLng) * Math.cos(to[1] * rad)
  const x = Math.cos(from[1] * rad) * Math.sin(to[1] * rad) - Math.sin(from[1] * rad) * Math.cos(to[1] * rad) * Math.cos(dLng)
  return (Math.atan2(y, x) / rad + 360) % 360
}

/** A black dot with a soft cone showing which way the trip heads. */
function originElement(heading: number) {
  const root = document.createElement("div")
  root.className = "relative size-5"

  const cone = document.createElement("div")
  cone.className = "pointer-events-none absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2"
  cone.style.background = `conic-gradient(from ${heading - 28}deg, transparent 0deg, rgb(0 0 0 / 0.75) 28deg, transparent 56deg, transparent 360deg)`
  cone.style.maskImage = "radial-gradient(circle, #000 15%, transparent 68%)"

  const dot = document.createElement("div")
  dot.className = "relative size-5 rounded-full border-[3px] border-white bg-g900 shadow-md"

  root.append(cone, dot)
  return root
}

function destinationElement(posterSrc: string, title: string) {
  const img = document.createElement("img")
  img.src = posterSrc
  img.alt = ""
  img.title = title
  img.className = "size-10 rounded-full border-2 border-white object-cover shadow-lg"
  return img
}

export default function EventDirectionsCanvas({ directions, expanded }: { directions: EventDirectionsData; expanded: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const posterRef = useRef<HTMLImageElement | null>(null)
  const controlRef = useRef<mapboxgl.NavigationControl | null>(null)

  useEffect(() => {
    if (!container.current) return
    mapboxgl.accessToken = MAPBOX_TOKEN

    const { route, origin, destination, event } = directions
    const bounds = new mapboxgl.LngLatBounds()
    route.forEach(([lng, lat]) => bounds.extend([lng, lat]))

    const map = new mapboxgl.Map({
      container: container.current,
      style: MAP_STYLE,
      bounds,
      fitBoundsOptions: { padding: fitPadding(false) },
      // The arrival card covers the bottom-left corner, so the Mapbox logo sits on the other side.
      logoPosition: "bottom-right",
      scrollZoom: false,
    })
    mapRef.current = map

    const observer = new ResizeObserver(() => map.resize())
    observer.observe(container.current)

    map.on("load", () => {
      map.addSource(ROUTE_SOURCE, {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: route.map(([lng, lat]) => [lng, lat]) } },
      })
      map.addLayer({
        id: "route-line",
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ROUTE_COLOR, "line-width": 4 },
      })
    })

    const lookAhead = route[Math.min(3, route.length - 1)]
    const originMarker = new mapboxgl.Marker({ element: originElement(bearing([origin.lng, origin.lat], lookAhead)) })
      .setLngLat([origin.lng, origin.lat])
      .addTo(map)

    const poster = destinationElement(event.posterSrc, event.title)
    posterRef.current = poster
    const destinationMarker = new mapboxgl.Marker({ element: poster }).setLngLat([destination.lng, destination.lat]).addTo(map)

    return () => {
      observer.disconnect()
      originMarker.remove()
      destinationMarker.remove()
      map.remove()
      mapRef.current = null
      posterRef.current = null
      controlRef.current = null
    }
  }, [directions])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.resize()

    posterRef.current?.classList.remove("size-10", "size-14")
    posterRef.current?.classList.add(expanded ? "size-14" : "size-10")

    if (expanded) {
      map.scrollZoom.enable()
      controlRef.current = new mapboxgl.NavigationControl({ showCompass: false })
      map.addControl(controlRef.current, "bottom-right")
    } else {
      map.scrollZoom.disable()
      if (controlRef.current) map.removeControl(controlRef.current)
      controlRef.current = null
    }

    const bounds = new mapboxgl.LngLatBounds()
    directions.route.forEach(([lng, lat]) => bounds.extend([lng, lat]))
    map.fitBounds(bounds, {
      padding: fitPadding(expanded),
      animate: expanded && !prefersReducedMotion(),
      linear: true,
      duration: MAP_EXPANSION_DURATION,
      easing: cssEaseFunction("--ease-in-out"),
    })
  }, [expanded, directions])

  return <div ref={container} className="size-full bg-g30" />
}
