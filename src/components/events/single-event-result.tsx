"use client"

import Image from "next/image"
import { useRef } from "react"
import { EventPlanButton, type EventPlanControls } from "@/components/events/event-plan-button"
import { EventResultDetails } from "@/components/events/event-result-details"
import { PriceTag } from "@/components/events/price-tag"
import { SaveToPlanButton } from "@/components/events/save-to-plan-button"
import { buttonVariants } from "@/components/ui/button"
import type { EventResult } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/** Shows an event’s poster, essentials, ticket action, and expandable details. */
export function SingleEventResult({ event, planControls }: { event: EventResult; planControls?: EventPlanControls }) {
  const artwork = useRef<HTMLDivElement>(null)
  const date = event.date ?? event.details?.schedule?.flatMap((day) => day.date ? [day.date] : []).sort()[0]
  const saveButtonClass = "hover:bg-transparent hover:text-g500 @[360px]:size-14 dark:hover:bg-transparent dark:hover:text-g50"

  return (
    <article
      data-slot="single-event-result"
      aria-label={event.title}
      className="@container w-full max-w-chat-result rounded-lg bg-muted p-(--card-inset) [--card-inset:12px]"
    >
      <div ref={artwork} className="relative isolate flex aspect-[532/462] min-h-52 w-full flex-col justify-end overflow-hidden rounded-lg bg-poster-scrim px-3 pb-4 text-g0 @[360px]:min-h-60 @[360px]:px-4 @[360px]:pb-5 @[380px]:px-5">
        <Image src={event.posterSrc} alt="" fill sizes="(max-width: 420px) 100vw, 396px" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-poster-scrim from-15% via-poster-scrim/70 via-35% to-transparent to-65%" />

        <div className="mb-2 flex items-baseline justify-between gap-x-3">
          <h3 className="min-w-0 text-title-body [overflow-wrap:anywhere] @[340px]:text-title-subsection @[380px]:text-title-screen">
            {event.title}
          </h3>
          <span
            data-slot="event-time"
            title={event.time}
            className="max-w-[40cqw] shrink-0 truncate text-xs @[360px]:text-body"
          >
            {event.time}
          </span>
        </div>
        <div className="flex items-start gap-3 @[380px]:items-center">
          <div data-slot="event-date-badge" className="grid size-11 shrink-0 content-center justify-items-center rounded-lg bg-g0 text-g900 @[300px]:size-12 @[360px]:size-14 @[380px]:size-16">
            <span className="text-body-bold @[360px]:text-body-lg-bold @[380px]:text-title-body">{event.month}</span>
            <span className="text-xs @[360px]:text-body">{event.day}</span>
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-body [overflow-wrap:anywhere] @[380px]:text-body-lg">{event.venue}</p>
            <PriceTag>From {event.price}</PriceTag>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <a href={event.ticketHref} className={cn(buttonVariants({ size: "lg" }), "min-w-0 flex-1 @[360px]:h-14")}>
          Get ticket
        </a>
        {date ? (
          <EventPlanButton
            event={{ title: event.title, date, venue: event.venue, posterSrc: event.posterSrc, priceLabel: `From ${event.price}`, ticketHref: event.ticketHref }}
            controls={planControls}
            artwork={artwork}
            size="icon-lg"
            iconClassName="size-6"
            className={saveButtonClass}
          />
        ) : (
          <SaveToPlanButton
            label={event.title}
            disabled={Boolean(planControls)}
            title={planControls ? "Event date not published" : undefined}
            size="icon-lg"
            iconClassName="size-6"
            className={saveButtonClass}
          />
        )}
      </div>
      <EventResultDetails event={event} />
    </article>
  )
}
