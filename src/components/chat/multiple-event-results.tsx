"use client"

import { useState } from "react"
import Image from "next/image"
import { CalendarHeart, Tag, Ticket } from "@phosphor-icons/react"
import { PosterFallback } from "@/components/chat/poster-fallback"
import { Button, buttonVariants } from "@/components/ui/button"

type EventListEntry = {
  title: string
  posterSrc?: string
  venue: string
  priceLabel: string
  ticketHref: string
}

export type EventDateGroup = {
  date: string
  events: readonly EventListEntry[]
}

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

function EventListRow({ event }: { event: EventListEntry }) {
  const [saved, setSaved] = useState(false)

  return (
    <li className="flex items-start gap-2.5">
      {event.posterSrc ? (
        <Image src={event.posterSrc} alt="" width={64} height={64} className="size-10 shrink-0 rounded-lg object-cover object-[35%_center] @[240px]:size-12 @[340px]:size-16" />
      ) : (
        <PosterFallback title={event.title} className="size-10 shrink-0 rounded-lg @[240px]:size-12 @[340px]:size-16" />
      )}
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 gap-y-1 @[340px]:gap-y-0">
        <h4 title={event.title} className="truncate text-[13px]/[18px] font-semibold @[260px]:text-[14px]/[22px]">{event.title}</h4>
        <p title={event.venue} className="col-start-1 row-start-2 truncate text-xs text-muted-foreground @[340px]:text-body">{event.venue}</p>
        <div className="col-start-2 row-span-2 row-start-1 flex">
          <a
            href={event.ticketHref}
            aria-label={`Tickets for ${event.title}`}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Ticket aria-hidden="true" />
          </a>
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label={`Save ${event.title} to plan`}
            aria-pressed={saved}
            onClick={() => setSaved((wasSaved) => !wasSaved)}
          >
            <CalendarHeart weight={saved ? "fill" : "regular"} aria-hidden="true" />
          </Button>
        </div>
        <p className="col-span-2 flex items-center gap-1 text-xs/[18px] font-medium @[340px]:mt-0.5">
          <Tag size={12} weight="fill" className="shrink-0" aria-hidden="true" />
          {event.priceLabel}
        </p>
      </div>
    </li>
  )
}

export function MultipleEventResults({ groups }: { groups: readonly EventDateGroup[] }) {
  if (groups.length === 0) return null

  return (
    <ol
      data-slot="multiple-event-results"
      aria-label="Events by date"
      className="@container relative w-full max-w-chat-result space-y-5 rounded-lg bg-muted p-3 text-foreground before:absolute before:start-[18px] before:top-6 before:bottom-0 before:border-s before:border-dashed before:border-input"
    >
      {groups.map(({ date, events }) => (
        <li key={date} className="relative ms-1.5 ps-3.5">
          <span aria-hidden="true" className="absolute start-[-5px] top-1.5 size-3 rounded-full bg-foreground" />
          <h3 className="text-body @[340px]:text-body-lg"><time dateTime={date}>{dateFormat.format(new Date(date))}</time></h3>
          <ul className="mt-3 space-y-4">
            {events.map((event) => <EventListRow key={`${event.title}-${event.ticketHref}`} event={event} />)}
          </ul>
        </li>
      ))}
    </ol>
  )
}
