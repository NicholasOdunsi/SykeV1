"use client"

import { useState } from "react"
import Image from "next/image"
import { CalendarHeart, Tag } from "@phosphor-icons/react"
import { EventResultDetails, type EventDetails } from "@/components/chat/event-result-details"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type EventResult = {
  title: string
  posterSrc: string
  month: string
  day: string
  venue: string
  time: string
  price: string
  ticketHref: string
  details?: EventDetails
}

export function SingleEventResult({ event }: { event: EventResult }) {
  const [saved, setSaved] = useState(false)

  return (
    <article
      data-slot="single-event-result"
      aria-label={event.title}
      className="@container w-full max-w-chat-result rounded-[calc(var(--poster-radius)+var(--card-inset))] bg-muted p-(--card-inset) [--card-inset:12px] [--poster-radius:8px]"
    >
      <div className="relative isolate flex aspect-[532/462] min-h-52 w-full flex-col justify-end overflow-hidden rounded-(--poster-radius) bg-[#10232c] px-3 pb-4 text-g0 @[360px]:min-h-60 @[360px]:px-4 @[360px]:pb-5 @[380px]:px-5">
        <Image src={event.posterSrc} alt="" fill sizes="(max-width: 420px) 100vw, 396px" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#10232c] from-15% via-[#10232c]/70 via-35% to-transparent to-65%" />

        <div className="mb-1.5 flex items-center justify-between gap-2.5">
          <h3 className="min-w-0 break-words text-title-body @[340px]:text-title-subsection @[380px]:text-title-screen">{event.title}</h3>
          <div data-slot="event-date-badge" className="hidden size-12 shrink-0 content-center justify-items-center rounded-[8px] bg-g0 text-g900 @[300px]:grid @[360px]:size-14 @[380px]:size-16">
            <span className="text-body-bold @[360px]:text-body-lg-bold @[380px]:text-title-body">{event.month}</span>
            <span className="text-xs @[360px]:text-body">{event.day}</span>
          </div>
        </div>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-body @[380px]:text-body-lg">
            <span className="min-w-0 break-words">{event.venue}</span>
            <span className="text-xs @[360px]:text-body">
              <span data-slot="event-date-inline" className="@[300px]:hidden">{event.month} {event.day} · </span>
              {event.time}
            </span>
          </div>
          <p className="flex items-center gap-1 text-body-bold @[380px]:text-body-lg-bold">
            <Tag size={14} weight="fill" className="shrink-0" aria-hidden="true" />
            From {event.price}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <a href={event.ticketHref} className={cn(buttonVariants({ size: "lg" }), "min-w-0 flex-1 @[360px]:h-14")}>
          Get ticket
        </a>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label={`Save ${event.title} to plan`}
          aria-pressed={saved}
          onClick={() => setSaved((wasSaved) => !wasSaved)}
          className="hover:bg-transparent hover:text-g500 @[360px]:size-14 dark:hover:bg-transparent dark:hover:text-g50"
        >
          <CalendarHeart className="size-6" weight={saved ? "fill" : "regular"} aria-hidden="true" />
        </Button>
      </div>
      {event.details && <EventResultDetails details={event.details} />}
    </article>
  )
}
