"use client"

import { useRef, useState, type ReactNode } from "react"
import Image from "next/image"
import { Popover } from "@base-ui/react/popover"
import { CalendarBlank, CaretDown, Info, MapPin, Microphone, MusicNotes, Tag, Ticket, type Icon } from "@phosphor-icons/react"
import { EventSources, type EventSource } from "@/components/chat/event-sources"
import { PosterFallback } from "@/components/chat/poster-fallback"
import { Badge } from "@/components/ui/badge"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ComparisonEvent = {
  id: string
  title: string
  /** A shorter name for the pickers: "Èkó Groove". */
  shortTitle?: string
  posterSrc?: string
  /** "Sun 20 Dec" */
  date: string
  /** "8 pm – 4 am". Leave out when it isn't published. */
  time?: string
  venue: string
  area?: string
  /** The lowest entry price, in whole currency units. Leave out when it isn't published. */
  price?: number
  /** The platform and direct link for buying this event's tickets. */
  ticketSource?: EventSource
  /** "House · Amapiano" */
  sound?: string
  lineup?: string
  /** One thing worth knowing: "18+ · ID required", "Dress code: all black". */
  note?: string
}

const currency = "₦"

const NotPublished = () => <span className="block text-[11px]/4 text-muted-foreground italic">Not published</span>

const name = (event: ComparisonEvent) => event.shortTitle ?? event.title

function Poster({ event, className }: { event: ComparisonEvent; className?: string }) {
  return event.posterSrc ? (
    <Image src={event.posterSrc} alt="" width={96} height={128} className={cn("shrink-0 rounded-lg object-cover", className)} />
  ) : (
    <PosterFallback title={event.title} className={cn("shrink-0 rounded-lg", className)} />
  )
}

/**
 * Two events side by side. The labels are a thin strip of icons, so both columns get almost the whole
 * width of a phone, and two pickers choose which events are compared: any two of however many there
 * are. Missing facts say "Not published", and "Lowest" looks across every event, not just the pair.
 */
export function EventComparison({ events, context, initialEventIds }: {
  events: readonly ComparisonEvent[]
  context?: string
  initialEventIds?: readonly [string, string]
}) {
  const [pair, setPair] = useState<readonly [string, string]>()
  const [openSlot, setOpenSlot] = useState<0 | 1 | null>(null)
  const pickerRow = useRef<HTMLDivElement>(null)

  const [firstId, secondId] = pair ?? initialEventIds ?? []
  const preferredSecond = events.find((event) => event.id === secondId)
  const first = events.find((event) => event.id === firstId) ?? events.find((event) => event.id !== preferredSecond?.id)
  const second = preferredSecond && preferredSecond.id !== first?.id
    ? preferredSecond
    : events.find((event) => event.id !== first?.id)
  if (!first || !second) return null
  const shown = [first, second] as const

  const choose = (slot: 0 | 1, id: string) => {
    // Picking the event on the other side trades the two places.
    if (id === shown[1 - slot].id) setPair([second.id, first.id])
    else setPair(slot === 0 ? [id, second.id] : [first.id, id])
    setOpenSlot(null)
  }

  const priced = events.filter((event) => event.price != null)
  const lowest = priced.length > 1 ? priced.reduce((a, b) => (b.price! < a.price! ? b : a)) : null

  const rows: { label: string; Icon: Icon; cell: (event: ComparisonEvent) => ReactNode }[] = [
    {
      label: "When",
      Icon: CalendarBlank,
      cell: (e) => (
        <>
          <b className="font-semibold">{e.date}</b>
          <span className="block text-[11px] text-muted-foreground">{e.time ?? "Time not published"}</span>
        </>
      ),
    },
    {
      label: "Where",
      Icon: MapPin,
      cell: (e) => (
        <>
          <b className="font-semibold">{e.venue}</b>
          {e.area && <span className="block text-[11px] text-muted-foreground">{e.area}</span>}
        </>
      ),
    },
    {
      label: "From",
      Icon: Tag,
      cell: (e) =>
        e.price == null ? (
          <NotPublished />
        ) : (
          <span className="inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-0.5">
            <b className="font-semibold whitespace-nowrap @max-[260px]:text-[11px]">{formatPrice(e.price, currency)}</b>
            {lowest?.id === e.id && (
              <Badge className="h-auto rounded-[3px] border-0 px-1 py-[3px] text-[10px]/none font-semibold @max-[260px]:px-0.5 @max-[260px]:text-[9px]/none">Lowest</Badge>
            )}
          </span>
        ),
    },
    ...(shown.some((event) => event.ticketSource) ? [{
      label: "Get tickets",
      Icon: Ticket,
      cell: (event: ComparisonEvent) => event.ticketSource ? (
        <div className="[&>a]:max-w-full @max-[260px]:[&>a]:gap-1 @max-[260px]:[&>a]:pe-1 @max-[260px]:[&>a]:text-[11px]">
          <EventSources sources={[event.ticketSource]} />
        </div>
      ) : <NotPublished />,
    }] : []),
    { label: "Sound", Icon: MusicNotes, cell: (e) => (e.sound ? <b className="font-semibold">{e.sound}</b> : <NotPublished />) },
    { label: "Lineup", Icon: Microphone, cell: (e) => (e.lineup ? <b className="font-semibold">{e.lineup}</b> : <NotPublished />) },
    { label: "Good to know", Icon: Info, cell: (e) => (e.note ? <b className="font-medium">{e.note}</b> : <NotPublished />) },
  ]

  return (
    <section data-slot="event-comparison" aria-label="Event comparison" className="@container w-full max-w-chat-result rounded-lg bg-muted p-2">
      <header className="flex items-baseline justify-between gap-2.5 px-1 pt-0.5 pb-2">
        <h3 className="text-[15px]/5 font-semibold">Compare</h3>
        <p className="text-end text-[11px]/4 text-muted-foreground">
          {context && `${context} · `}pick any two of {events.length}
        </p>
      </header>

      <div ref={pickerRow} className="mb-2.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
        {([0, 1] as const).map((slot) => {
          const current = shown[slot]
          return (
            <div key={slot} className="contents">
              {slot === 1 && <span className="text-[11px] font-semibold text-muted-foreground">vs</span>}
              <Popover.Root
                open={openSlot === slot}
                onOpenChange={(open) => setOpenSlot((shownSlot) => open ? slot : shownSlot === slot ? null : shownSlot)}
              >
                <Popover.Trigger
                  aria-label={`${slot === 0 ? "First" : "Second"} event: ${current.title}. Change`}
                  className="flex min-w-0 cursor-pointer items-center gap-2 rounded-lg bg-background p-[7px] text-start ring-1 ring-border outline-none transition-surface focus-visible:ring-2 focus-visible:ring-ring data-popup-open:ring-2 data-popup-open:ring-foreground"
                >
                  <Poster event={current} className="h-[34px] w-[26px] rounded-sm" />
                  <span className="line-clamp-2 min-w-0 flex-1 text-xs/[15px] font-semibold [overflow-wrap:anywhere]">{name(current)}</span>
                  <CaretDown size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner anchor={pickerRow} side="bottom" align="start" sideOffset={6} className="z-50">
                    <Popover.Popup className="max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) overflow-y-auto rounded-[8px] bg-popover p-1.5 text-popover-foreground shadow-[0_8px_24px_rgb(0_0_0/0.18)] ring-1 ring-border">
                      <Popover.Title className="sr-only">Choose an event to compare</Popover.Title>
                      <ul className="grid gap-0.5">
                        {events.map((event) => {
                          const status = shown.some((s) => s.id === event.id) ? (event.id === current.id ? "Current" : "Showing") : null
                          return (
                            <li key={event.id}>
                              <button
                                type="button"
                                onClick={() => choose(slot, event.id)}
                                aria-current={status === "Current" || undefined}
                                className="flex w-full cursor-pointer items-center gap-2.5 rounded-md p-[7px] text-start text-[13px]/4 outline-none hover:bg-muted focus-visible:bg-muted"
                              >
                                <Poster event={event} className="h-10 w-[30px] rounded-sm" />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-semibold">{name(event)}</span>
                                  <span className="block text-[11px] text-muted-foreground">{event.price == null ? "Price not published" : `From ${formatPrice(event.price, currency)}`}</span>
                                </span>
                                {status && <span className="shrink-0 text-xs font-semibold">{status}</span>}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </div>
          )
        })}
      </div>

      <div className="overflow-hidden rounded-lg bg-background">
        <table className="w-full table-fixed border-collapse text-xs">
          <caption className="sr-only">{`${name(shown[0])} compared with ${name(shown[1])}`}</caption>
          <colgroup>
            <col className="w-[34px]" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <td />
              {shown.map((event) => (
                <th key={event.id} scope="col">
                  <span className="sr-only">{event.title}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, Icon, cell }) => (
              <tr key={label} className="border-t border-border">
                <th scope="row" title={label} className="border-e border-border bg-muted/60 text-center font-normal text-muted-foreground">
                  <Icon size={16} className="mx-auto" aria-hidden="true" />
                  <span className="sr-only">{label}</span>
                </th>
                {shown.map((event) => (
                  <td key={event.id} className="p-2 align-top leading-4 [overflow-wrap:anywhere] @max-[260px]:px-1">
                    {cell(event)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lowest && (
        <p className="px-1 pt-2 text-[11px]/4 text-muted-foreground">
          Lowest of all {events.length}: <b className="font-semibold text-foreground">{name(lowest)}</b>, {formatPrice(lowest.price!, currency)}
        </p>
      )}
    </section>
  )
}
