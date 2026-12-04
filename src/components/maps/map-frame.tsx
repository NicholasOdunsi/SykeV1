"use client"

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ArrowsIn, ArrowsOutSimple, MapTrifold } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { MAPBOX_TOKEN, MAP_EXPANSION_DURATION } from "@/lib/map"
import { cssEase } from "@/lib/motion"
import { cn } from "@/lib/utils"

type MapFrameProps = {
  label: string
  slot: string
  /** The map itself; it fills the frame and is told whether the frame is full screen. */
  map: (expanded: boolean) => ReactNode
  /** Extra layers over the map (lists, cards), given the same state. */
  overlay?: (expanded: boolean) => ReactNode
  /** Classes for the map's wrapper while full screen, e.g. to lift controls above a footer. */
  expandedMapClassName?: string
}

type View = "inline" | "opening" | "expanded" | "closing"

type MapPose = {
  clipPath: string
  mapTransform: string
  buttonTransform: string
}

const expandedPose: MapPose = {
  clipPath: "inset(0px round 0px)",
  mapTransform: "translate(0px, 0px)",
  buttonTransform: "translate(0px, 0px)",
}

function inlineMapPose(anchor: HTMLElement, frame: HTMLElement, button: HTMLElement): MapPose {
  const preview = anchor.getBoundingClientRect()
  const viewport = frame.getBoundingClientRect()
  const control = button.getBoundingClientRect()
  const style = getComputedStyle(frame)
  const inset = parseFloat(style.getPropertyValue("--map-inset"))
  const radius = style.getPropertyValue("--radius").trim()
  const top = preview.top - viewport.top
  const right = viewport.right - preview.right
  const bottom = viewport.bottom - preview.bottom
  const left = preview.left - viewport.left
  return {
    clipPath: `inset(${top + inset}px ${right + inset}px ${bottom + inset}px ${left + inset}px round ${radius})`,
    mapTransform: `translate(${(left - right) / 2}px, ${(top - bottom) / 2}px)`,
    buttonTransform: `translate(${preview.right - inset - 8 - control.right}px, ${preview.top + inset + 8 - control.top}px)`,
  }
}

/**
 * Reveals the same live map in full screen and leaves its original space in the conversation.
 * The composer stays above the full-screen map, and Escape returns to the inline card.
 */
export function MapFrame({ label, slot, map, overlay, expandedMapClassName }: MapFrameProps) {
  const [view, setView] = useState<View>("inline")
  const anchorRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const interrupted = useRef<MapPose | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const fullScreen = view !== "inline"
  const showingExpanded = view === "opening" || view === "expanded"

  useEffect(() => {
    if (!fullScreen) return
    const onKey = (event: KeyboardEvent) => {
      const dialog = event.target instanceof HTMLElement ? event.target.closest('[role="dialog"]') : null
      if (event.key === "Escape" && !event.defaultPrevented && (!dialog || dialog.contains(frameRef.current))) {
        interrupted.current = null
        setView("inline")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [fullScreen])

  useLayoutEffect(() => {
    if (view === "inline" || view === "expanded") return
    const anchor = anchorRef.current
    const frame = frameRef.current
    const surface = mapRef.current
    const button = buttonRef.current
    if (!anchor || !frame || !surface || !button) return

    const inline = inlineMapPose(anchor, frame, button)
    const opening = view === "opening"
    const from = interrupted.current ?? (opening ? inline : expandedPose)
    const to = opening ? expandedPose : inline
    interrupted.current = null
    const options = { duration: MAP_EXPANSION_DURATION, easing: cssEase("--ease-in-out"), fill: "both" } as const

    // Crop the live map to the moving edges instead of stretching the map or its labels.
    const reveal = frame.animate([{ clipPath: from.clipPath }, { clipPath: to.clipPath }], options)
    const moveMap = surface.animate([{ transform: from.mapTransform }, { transform: to.mapTransform }], options)
    const moveButton = button.animate([{ transform: from.buttonTransform }, { transform: to.buttonTransform }], options)
    reveal.onfinish = () => setView(opening ? "expanded" : "inline")

    return () => {
      reveal.onfinish = null
      reveal.cancel()
      moveMap.cancel()
      moveButton.cancel()
    }
  }, [view])

  function toggle() {
    const next = !showingExpanded
    const frame = frameRef.current
    const surface = mapRef.current
    const button = buttonRef.current
    if (reducedMotion || !frame?.animate || !surface || !button) {
      interrupted.current = null
      setView(next ? "expanded" : "inline")
      return
    }

    if (view === "opening" || view === "closing") {
      interrupted.current = {
        clipPath: getComputedStyle(frame).clipPath,
        mapTransform: getComputedStyle(surface).transform,
        buttonTransform: getComputedStyle(button).transform,
      }
    }
    setView(next ? "opening" : "closing")
  }

  // Mapbox throws without a token, which would take the whole page down; show a quiet tile instead.
  if (!MAPBOX_TOKEN) {
    return (
      <section
        data-slot={slot}
        aria-label={label}
        className="grid aspect-[4/3] w-full max-w-chat-result place-items-center content-center gap-2 rounded-lg bg-muted p-6 text-center text-body text-muted-foreground"
      >
        <MapTrifold size={28} aria-hidden="true" />
        <p>Map unavailable</p>
      </section>
    )
  }

  return (
    <div ref={anchorRef} className="relative aspect-[4/3] w-full max-w-chat-result">
      <section
        ref={frameRef}
        data-slot={slot}
        aria-label={label}
        data-expanded={fullScreen}
        className={cn(
          "inset-0 isolate overflow-hidden bg-muted [--map-inset:12px]",
          fullScreen ? "fixed z-50" : "absolute rounded-lg p-(--map-inset)",
        )}
      >
        <div ref={mapRef} className={cn("size-full overflow-hidden", !fullScreen && "rounded-lg", fullScreen && expandedMapClassName)}>
          {map(fullScreen)}
        </div>
        {view === "inline" && overlay?.(false)}
        {view === "expanded" && overlay?.(true)}
        <Button
          ref={buttonRef}
          variant="outline"
          size="icon"
          aria-label={showingExpanded ? "Collapse map" : "Expand map"}
          aria-pressed={showingExpanded}
          onClick={toggle}
          className={cn("absolute z-20 rounded-full shadow-md", fullScreen ? "end-4 top-4" : "end-5 top-5")}
        >
          {showingExpanded ? <ArrowsIn aria-hidden="true" /> : <ArrowsOutSimple aria-hidden="true" />}
        </Button>
      </section>
    </div>
  )
}
