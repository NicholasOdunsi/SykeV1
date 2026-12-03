"use client"

import { useState } from "react"
import { Popover } from "@base-ui/react/popover"
import { CaretUpDown, Check } from "@phosphor-icons/react"
import { EventPoster } from "@/components/events/event-poster"
import { EventSources } from "@/components/events/event-sources"
import { buttonVariants } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import type { ComparisonEvent, EventComparisonData } from "@/lib/schemas"
import { cn } from "@/lib/utils"

function eventName(event: ComparisonEvent) {
  return event.shortTitle ?? event.title
}

/**
 * Compares two events in aligned columns. Each picker anchors to its own column,
 * and the artwork, essentials and ticket link follow the selected event.
 */
export function EventComparison({ comparison }: { comparison: EventComparisonData }) {
  const { events, context, initialEventIds } = comparison
  const [pair, setPair] = useState<readonly [string, string]>()
  const [openSlot, setOpenSlot] = useState<0 | 1 | null>(null)

  const [firstId, secondId] = pair ?? initialEventIds ?? []
  const preferredSecond = events.find((event) => event.id === secondId)
  const first = events.find((event) => event.id === firstId) ?? events.find((event) => event.id !== preferredSecond?.id)
  const second = preferredSecond && preferredSecond.id !== first?.id
    ? preferredSecond
    : events.find((event) => event.id !== first?.id)
  if (!first || !second) return null
  const shown = [first, second] as const

  function choose(slot: 0 | 1, id: string) {
    // Selecting the opposite column's event swaps the pair without showing a duplicate.
    if (id === shown[1 - slot].id) setPair([shown[1].id, shown[0].id])
    else setPair(slot === 0 ? [id, shown[1].id] : [shown[0].id, id])
    setOpenSlot(null)
  }

  const showContext = context && shown.some((event) => event.date !== context)

  return (
    <section data-slot="event-comparison" aria-label="Event comparison" className="@container w-full max-w-chat-result rounded-lg bg-muted p-3">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-body-bold">Compare events</h3>
        {showContext && <p className="text-xs text-muted-foreground">{context}</p>}
      </header>

      <div className="grid grid-cols-2 gap-x-3 gap-y-2 @[340px]:gap-x-4">
        {shown.map((event, index) => {
          const slot = index === 0 ? 0 : 1
          const other = shown[1 - slot]
          const location = event.area ? `${event.venue}, ${event.area}` : event.venue

          return (
            <article
              key={slot}
              aria-label={event.title}
              className="row-span-7 grid min-w-0 grid-rows-subgrid [overflow-wrap:anywhere]"
            >
              <Popover.Root
                open={openSlot === slot}
                onOpenChange={(open) => setOpenSlot((current) => open ? slot : current === slot ? null : current)}
              >
                <Popover.Trigger
                  aria-label={`Change ${slot === 0 ? "first" : "second"} event: ${event.title}`}
                  className={cn(buttonVariants({ variant: "outline" }), "w-full min-w-0 justify-between border-border px-2.5 text-start @[340px]:px-3")}
                >
                  <span className="min-w-0 truncate" title={event.title}>{eventName(event)}</span>
                  <CaretUpDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
                    <Popover.Popup className="max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md">
                      <Popover.Title className="sr-only">Choose an event to compare</Popover.Title>
                      <ul className="grid gap-0.5">
                        {events.map((option) => {
                          const selected = option.id === event.id
                          const price = option.price == null ? "Price not published" : `From ${formatPrice(option.price)}`
                          const description = option.id === other.id ? "Swap columns" : price

                          return (
                            <li key={option.id}>
                              <button
                                type="button"
                                onClick={() => choose(slot, option.id)}
                                aria-label={`${option.title}: ${description}`}
                                aria-current={selected || undefined}
                                className="flex w-full items-start justify-between gap-1.5 rounded-lg px-2 py-1.5 text-start text-body-bold [overflow-wrap:anywhere] outline-none hover:bg-muted focus-visible:bg-muted aria-current:bg-muted"
                              >
                                <span className="min-w-0">
                                  <span className="block">{eventName(option)}</span>
                                  <span className="block text-xs text-muted-foreground">{description}</span>
                                </span>
                                {selected && <Check weight="bold" aria-hidden="true" className="mt-1 size-3.5 shrink-0" />}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>

              <EventPoster
                title={event.title}
                src={event.posterSrc}
                width={192}
                height={256}
                className="h-28 w-full rounded-lg @[340px]:h-32"
              />

              <dl className="row-span-5 grid min-w-0 grid-rows-subgrid">
                <div className="border-t border-border pt-2">
                  <dt className="text-xs text-muted-foreground">From</dt>
                  <dd className={event.price == null ? "text-body text-muted-foreground" : "text-body-bold tabular-nums"}>
                    {event.price == null ? "Price not published" : formatPrice(event.price)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Location</dt>
                  <dd className="truncate text-body-bold" title={location}>{location}</dd>
                </div>

                <div>
                  <dt className="text-xs text-muted-foreground">Date</dt>
                  <dd className="text-body-bold">{event.date}</dd>
                </div>

                <div>
                  <dt className="text-xs text-muted-foreground">Time</dt>
                  <dd className={event.time ? "text-body-bold" : "text-body text-muted-foreground"}>
                    {event.time ?? "Not published"}
                  </dd>
                </div>

                <div className="min-w-0 space-y-1">
                  <dt className="text-xs text-muted-foreground">Purchase tickets</dt>
                  <dd className="[&>a]:max-w-full">
                    {event.ticketSource ? (
                      <EventSources sources={[event.ticketSource]} />
                    ) : (
                      <span className="text-xs text-muted-foreground">Ticket link not published</span>
                    )}
                  </dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
    </section>
  )
}
