"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import { Tag, Ticket } from "@phosphor-icons/react"
import { EventPlanButton, type EventPlanControls } from "@/components/events/event-plan-button"
import { buttonVariants } from "@/components/ui/button"
import type { EventMapPin } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

type ItemProps = {
  pin: EventMapPin
  active: boolean
  onSelect: (title: string) => void
  scrollInline?: boolean
  planControls?: EventPlanControls
}

function EventMapItem({ pin, active, onSelect, scrollInline, planControls }: ItemProps) {
  const ref = useRef<HTMLLIElement>(null)
  const artwork = useRef<HTMLImageElement>(null)

  // Keep the selected event in view when it was chosen from the map.
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest", inline: scrollInline ? "center" : "nearest" })
  }, [active, scrollInline])

  return (
    <li
      ref={ref}
      aria-current={active || undefined}
      className={cn(
        "flex items-start gap-1 rounded-lg p-2 transition-surface",
        active ? "bg-muted ring-1 ring-ring" : "hover:bg-muted/60",
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(pin.title)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Image ref={artwork} src={pin.posterSrc} alt="" width={64} height={64} className="size-14 shrink-0 rounded-lg object-cover md:size-16" />
        <span className="min-w-0 flex-1">
          <span title={pin.title} className="block truncate text-body-lg-bold">{pin.title}</span>
          <span title={pin.venue} className="block truncate text-body text-muted-foreground">{pin.venue}</span>
          <span className="mt-0.5 flex items-center gap-1 text-xs/[18px] font-medium">
            <Tag size={12} weight="fill" className="shrink-0" aria-hidden="true" />
            <span className="truncate">{pin.priceLabel}</span>
            <span className="font-normal text-muted-foreground">· {dateFormat.format(new Date(pin.date))}</span>
          </span>
        </span>
      </button>
      <div className="flex shrink-0">
        <a href={pin.ticketHref} aria-label={`Tickets for ${pin.title}`} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
          <Ticket aria-hidden="true" />
        </a>
        <EventPlanButton event={pin} controls={planControls} artwork={artwork} />
      </div>
    </li>
  )
}

type ListProps = {
  pins: readonly EventMapPin[]
  activeTitle: string | null
  onSelect: (title: string) => void
  planControls?: EventPlanControls
}

/** Desktop: every event on the map, listed in a floating panel beside it. */
export function EventMapPanel({ pins, activeTitle, onSelect, planControls }: ListProps) {
  return (
    <aside
      aria-label="Events on the map"
      className="absolute start-4 top-4 z-10 hidden max-h-[calc(100%-2rem)] w-96 flex-col overflow-hidden rounded-lg bg-background shadow-xl md:flex"
    >
      <h3 className="border-b border-border px-4 py-3 text-title-body">{pins.length} {pins.length === 1 ? "Event" : "Events"}</h3>
      <ul className="space-y-1 overflow-y-auto p-2">
        {pins.map((pin) => (
          <EventMapItem key={pin.title} pin={pin} active={pin.title === activeTitle} onSelect={onSelect} planControls={planControls} />
        ))}
      </ul>
    </aside>
  )
}

/** Mobile: a footer strip of cards that scrolls sideways and snaps to each one. */
export function EventMapCards({ pins, activeTitle, onSelect, planControls }: ListProps) {
  return (
    <div
      role="group"
      aria-label="Events on the map"
      className="absolute inset-x-0 bottom-[var(--composer-h,0px)] z-10 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pt-2 pb-4 md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {pins.map((pin) => (
        <ul key={pin.title} className="w-[min(85vw,22rem)] shrink-0 snap-center rounded-lg bg-background shadow-xl">
          <EventMapItem pin={pin} active={pin.title === activeTitle} onSelect={onSelect} scrollInline planControls={planControls} />
        </ul>
      ))}
    </div>
  )
}
