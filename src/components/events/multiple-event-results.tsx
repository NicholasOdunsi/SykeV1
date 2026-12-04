"use client"

import { useRef } from "react"
import { Ticket } from "@phosphor-icons/react"
import { EventPlanButton, type EventPlanControls } from "@/components/events/event-plan-button"
import { EventPoster } from "@/components/events/event-poster"
import { PriceTag } from "@/components/events/price-tag"
import { buttonVariants } from "@/components/ui/button"
import type { CalendarEvent, EventDateGroup } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

function EventListRow({ event, planControls }: {
  event: CalendarEvent
  planControls?: EventPlanControls
}) {
  const artwork = useRef<HTMLSpanElement>(null)

  return (
    <li className="flex items-start gap-2.5">
      <span ref={artwork} className="size-10 shrink-0 @[240px]:size-12 @[340px]:size-16">
        <EventPoster title={event.title} src={event.posterSrc} className="size-full rounded-lg object-[35%_center]" />
      </span>
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 gap-y-1 @[340px]:gap-y-0">
        <h4 title={event.title} className="col-start-1 row-start-1 line-clamp-2 text-xs font-semibold text-balance [overflow-wrap:anywhere] @[260px]:text-body-bold">{event.title}</h4>
        <p title={event.venue} className="col-start-1 row-start-2 truncate text-xs text-muted-foreground @[340px]:text-body">{event.venue}</p>
        <div className="col-start-2 row-span-3 row-start-1 flex">
          <a
            href={event.ticketHref}
            aria-label={`Tickets for ${event.title}`}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Ticket aria-hidden="true" />
          </a>
          <EventPlanButton event={event} controls={planControls} artwork={artwork} />
        </div>
        <PriceTag className={cn("col-start-1 row-start-3 min-w-0 @[340px]:mt-0.5", event.priceLabel === "Price TBA" && "text-muted-foreground")}>
          <span className="[overflow-wrap:anywhere]">{event.priceLabel}</span>
        </PriceTag>
      </div>
    </li>
  )
}

/** Groups compact event rows by date, with ticket and save actions in a consistent column. */
export function MultipleEventResults({ groups, planControls }: {
  groups: readonly EventDateGroup[]
  planControls?: EventPlanControls
}) {
  if (groups.length === 0) return null

  return (
    <ol
      data-slot="multiple-event-results"
      aria-label="Events by date"
      className="@container relative w-full max-w-chat-result space-y-6 rounded-lg bg-muted p-3 text-foreground before:absolute before:start-[18px] before:top-6 before:bottom-0 before:border-s before:border-dashed before:border-input"
    >
      {groups.map(({ date, events }) => (
        <li key={date} className="relative ms-1.5 ps-3.5">
          <span aria-hidden="true" className="absolute start-[-5px] top-1.5 size-3 rounded-full bg-foreground" />
          <h3 className="text-body-bold @[340px]:text-body-lg-bold"><time dateTime={date}>{dateFormat.format(new Date(date))}</time></h3>
          <ul className="mt-3 space-y-4">
            {events.map((event) => (
              <EventListRow key={`${event.title}-${event.ticketHref}`} event={{ ...event, date }} planControls={planControls} />
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
