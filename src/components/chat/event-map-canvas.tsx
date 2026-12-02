"use client"

import { useEffect, useRef } from "react"
import mapboxgl from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MAP_STYLE } from "@/lib/map"
import type { EventMapPin } from "@/components/chat/event-map"

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

function posterElement(pin: EventMapPin) {
  const img = document.createElement("img")
  img.src = pin.posterSrc
  img.alt = ""
  img.title = pin.title
  img.className = "size-10 cursor-pointer rounded-full border-2 border-white object-cover shadow-lg"
  return img
}

function popupElement(pin: EventMapPin) {
  const root = document.createElement("div")
  root.className = "min-w-40 space-y-0.5 text-g900"

  const add = (parent: HTMLElement, tag: string, className: string, text: string) => {
    const el = document.createElement(tag)
    el.className = className
    el.textContent = text
    parent.append(el)
    return el
  }

  add(root, "div", "text-body-bold", pin.title)
  add(root, "div", "text-body text-g500", pin.venue)
  add(root, "div", "text-body text-g500", dateFormat.format(new Date(pin.date)))
  const footer = document.createElement("div")
  footer.className = "flex items-center justify-between gap-3 pt-2"
  add(footer, "span", "text-xs/[18px] font-medium", pin.priceLabel)
  const link = add(footer, "a", cn(buttonVariants({ size: "sm" })), "Get ticket") as HTMLAnchorElement
  link.href = pin.ticketHref
  root.append(footer)
  return root
}

type Props = {
  pins: readonly EventMapPin[]
  expanded: boolean
  activeTitle: string | null
  onSelect: (title: string) => void
}

// Same curve as --ease-out in globals.css, cubic-bezier(0.23, 1, 0.32, 1), for camera moves.
function easeOut(t: number) {
  const [x1, y1, x2, y2] = [0.23, 1, 0.32, 1]
  const bez = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3
  let lo = 0
  let hi = 1
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (bez(x1, x2, mid) < t) lo = mid
    else hi = mid
  }
  return bez(y1, y2, (lo + hi) / 2)
}

// Room the floating list leaves on the map: a side panel on desktop, a card strip on mobile.
function fitPadding(expanded: boolean): mapboxgl.PaddingOptions {
  if (!expanded) return { top: 64, bottom: 64, left: 64, right: 64 }
  const desktop = window.matchMedia("(min-width: 768px)").matches
  return desktop
    ? { top: 96, bottom: 96, left: 448, right: 96 }
    : { top: 96, bottom: 200, left: 48, right: 48 }
}

export default function EventMapCanvas({ pins, expanded, activeTitle, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const controlRef = useRef<mapboxgl.NavigationControl | null>(null)
  const markersRef = useRef<{ pin: EventMapPin; marker: mapboxgl.Marker; popup: mapboxgl.Popup }[]>([])
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  })

  useEffect(() => {
    if (!container.current) return
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ""

    const bounds = new mapboxgl.LngLatBounds()
    pins.forEach((p) => bounds.extend([p.lng, p.lat]))

    const map = new mapboxgl.Map({
      container: container.current,
      style: MAP_STYLE,
      bounds,
      fitBoundsOptions: { padding: fitPadding(false), maxZoom: 14 },
      attributionControl: true,
      scrollZoom: false,
    })
    mapRef.current = map

    // Expanding, collapsing and window resizes all change the container; keep the canvas in step.
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(container.current)

    const entries = pins.map((pin) => {
      const element = posterElement(pin)
      element.addEventListener("click", () => onSelectRef.current(pin.title))
      const popup = new mapboxgl.Popup({ offset: 26, closeButton: true, maxWidth: "260px" }).setDOMContent(popupElement(pin))
      const marker = new mapboxgl.Marker({ element }).setLngLat([pin.lng, pin.lat]).setPopup(popup).addTo(map)
      return { pin, marker, popup }
    })
    markersRef.current = entries

    return () => {
      observer.disconnect()
      entries.forEach((e) => e.marker.remove())
      markersRef.current = []
      map.remove()
      mapRef.current = null
      controlRef.current = null
    }
  }, [pins])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.resize()

    // The list replaces popups while expanded.
    markersRef.current.forEach(({ marker, popup }) => {
      popup.remove()
      marker.setPopup(expanded ? null : popup)
    })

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
    pins.forEach((p) => bounds.extend([p.lng, p.lat]))
    map.fitBounds(bounds, { padding: fitPadding(expanded), maxZoom: 14, animate: false })
  }, [expanded, pins])

  // Highlight the selected event's pin and bring it into view.
  useEffect(() => {
    markersRef.current.forEach(({ pin, marker }) => {
      const active = pin.title === activeTitle
      // Bigger posters in the full view, where there is room for them.
      const size = expanded ? (active ? "size-16" : "size-14") : active ? "size-12" : "size-10"
      marker.getElement().classList.remove("size-10", "size-12", "size-14", "size-16")
      marker.getElement().classList.add(size)
      marker.getElement().classList.toggle("ring-2", active)
      marker.getElement().classList.toggle("ring-g900", active)
      marker.getElement().style.zIndex = active ? "1" : ""
    })
    const map = mapRef.current
    const target = markersRef.current.find((e) => e.pin.title === activeTitle)
    if (!map || !target || !expanded) return
    map.easeTo({
      center: [target.pin.lng, target.pin.lat],
      padding: fitPadding(true),
      duration: 300,
      easing: easeOut,
    })
  }, [activeTitle, expanded, pins])

  return <div ref={container} className="size-full bg-g30" />
}
