"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { CalendarHeart, Tag, Ticket } from "@phosphor-icons/react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { EventMapPin } from "@/components/chat/event-map"

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

type ItemProps = {
  pin: EventMapPin
  active: boolean
  onSelect: (title: string) => void
  scrollInline?: boolean
}

function EventMapItem({ pin, active, onSelect, scrollInline }: ItemProps) {
  const [saved, setSaved] = useState(false)
  const ref = useRef<HTMLLIElement>(null)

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
        <Image src={pin.posterSrc} alt="" width={64} height={64} className="size-14 shrink-0 rounded-lg object-cover md:size-16" />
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
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          aria-label={`Save ${pin.title} to plan`}
          aria-pressed={saved}
          onClick={() => setSaved((wasSaved) => !wasSaved)}
        >
          <CalendarHeart weight={saved ? "fill" : "regular"} aria-hidden="true" />
        </Button>
      </div>
    </li>
  )
}

type ListProps = {
  pins: readonly EventMapPin[]
  activeTitle: string | null
  onSelect: (title: string) => void
}

/** Desktop: every event on the map, listed in a floating panel beside it. */
export function EventMapPanel({ pins, activeTitle, onSelect }: ListProps) {
  return (
    <aside
      aria-label="Events on the map"
      className="absolute start-4 top-4 z-10 hidden max-h-[calc(100%-2rem)] w-96 flex-col overflow-hidden rounded-lg bg-background shadow-xl md:flex"
    >
      <h3 className="border-b border-border px-4 py-3 text-title-body">{pins.length} {pins.length === 1 ? "Event" : "Events"}</h3>
      <ul className="space-y-1 overflow-y-auto p-2">
        {pins.map((pin) => (
          <EventMapItem key={pin.title} pin={pin} active={pin.title === activeTitle} onSelect={onSelect} />
        ))}
      </ul>
    </aside>
  )
}

/** Mobile: a footer strip of cards that scrolls sideways and snaps to each one. */
export function EventMapCards({ pins, activeTitle, onSelect }: ListProps) {
  return (
    <div
      role="group"
      aria-label="Events on the map"
      className="absolute inset-x-0 bottom-0 z-10 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {pins.map((pin) => (
        <ul key={pin.title} className="w-[min(85vw,22rem)] shrink-0 snap-center rounded-lg bg-background shadow-xl">
          <EventMapItem pin={pin} active={pin.title === activeTitle} onSelect={onSelect} scrollInline />
        </ul>
      ))}
    </div>
  )
}
