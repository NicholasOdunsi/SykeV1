"use client"

import { useEffect, useState, type ReactNode } from "react"
import { ArrowsIn, ArrowsOutSimple } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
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

/** The rounded card around a map, with an expand button that takes it full screen (Esc collapses). */
export function MapFrame({ label, slot, map, overlay, expandedMapClassName }: MapFrameProps) {
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!expanded) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [expanded])

  return (
    <section
      data-slot={slot}
      aria-label={label}
      className={cn(
        "relative isolate overflow-hidden bg-muted",
        expanded
          ? "fixed inset-0 z-50 rounded-none"
          : "aspect-[4/3] w-full max-w-chat-result rounded-[calc(var(--map-radius)+var(--map-inset))] p-(--map-inset) [--map-inset:12px] [--map-radius:4px]",
      )}
    >
      <div className={cn("size-full overflow-hidden", !expanded && "rounded-(--map-radius)", expanded && expandedMapClassName)}>
        {map(expanded)}
      </div>
      {overlay?.(expanded)}
      <Button
        variant="outline"
        size="icon"
        aria-label={expanded ? "Collapse map" : "Expand map"}
        aria-pressed={expanded}
        onClick={() => setExpanded((v) => !v)}
        className={cn("absolute z-20 rounded-full shadow-md", expanded ? "end-4 top-4" : "end-5 top-5")}
      >
        {expanded ? <ArrowsIn aria-hidden="true" /> : <ArrowsOutSimple aria-hidden="true" />}
      </Button>
    </section>
  )
}
