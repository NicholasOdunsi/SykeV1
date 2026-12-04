"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import { CaretLeft, Ticket } from "@phosphor-icons/react"
import { EventPoster } from "@/components/events/event-poster"
import { PosterFallback } from "@/components/events/poster-fallback"
import { PriceTag } from "@/components/events/price-tag"
import { AddEventToPlanButton, type EventPlanDestinations } from "@/components/events/add-event-to-plan-button"
import { EventPlanButton, type EventPlanControls } from "@/components/events/event-plan-button"
import { Button, buttonVariants } from "@/components/ui/button"
import { animateScroll, cssEase, prefersReducedMotion } from "@/lib/motion"
import type { CalendarEvent } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" })
const dayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })
const shortDayFormat = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })

// Posters behind the front one are tilted so a busy day reads as a pile, not a single event.
const stackTilt = ["", "rotate-[5deg]", "-rotate-[5deg]"]
// The same tilts as angles, for the posters that fly out of the stack.
const stackAngle = [0, 5, -5]

/** Events with artwork first, so a day's front poster, and its first card, is a real one when there is one. */
const artFirst = (events: readonly CalendarEvent[]) =>
  [...events].sort((a, b) => Number(!!b.posterSrc) - Number(!!a.posterSrc))

/* ---------------------------------------------------------------------------------------------
 * Motion: the month and a day are two views of the same thing, and the posters are what travel.
 *
 * Opening, everything runs from one start and one curve (--ease-out):
 *   - each poster leaves the day's stack and lands in its card, 40ms after the one before;
 *   - the month recedes behind them and the container grows to fit the list, on the first poster's clock;
 *   - each card's body and text come in just behind its poster, and the header after the first lands;
 *   - the page scrolls on the same curve, so the calendar's top meets the top of the screen as it lands.
 * Closing plays the posters back into the day, last card first, a little faster.
 * Reduced motion keeps only a quick crossfade.
 * ------------------------------------------------------------------------------------------- */
const OPEN_MS = 380
const CLOSE_MS = 320
const STAGGER_SPAN_MS = 160

type Pose = Keyframe & { transform?: string; opacity?: number | string; height?: string }

/**
 * Animates `el` from `from` to `to`. If it's already mid-animation (the person changed their mind),
 * it starts from where it is now instead, so reversing never jumps.
 */
function tween(el: Element, from: Pose, to: Pose, options: { duration: number; delay?: number; easing: string }) {
  const running = el.getAnimations().length > 0
  let start = from
  if (running) {
    const computed = getComputedStyle(el) as unknown as Record<string, string>
    start = Object.fromEntries(Object.keys(to).map((key) => [key, computed[key]]))
  }
  el.getAnimations().forEach((animation) => animation.cancel())
  return el.animate([start, to], { duration: options.duration, delay: options.delay ?? 0, easing: options.easing, fill: "both" })
}

function playSwitch(direction: "open" | "close", frame: HTMLElement, month: HTMLElement, day: HTMLElement, date: string) {
  const opening = direction === "open"
  const reduced = prefersReducedMotion()
  const easing = cssEase("--ease-out")
  const duration = opening ? OPEN_MS : CLOSE_MS
  const animations: Animation[] = []
  const add = (el: Element, from: Pose, to: Pose, options: { duration: number; delay?: number; easing?: string }) =>
    animations.push(tween(el, from, to, { easing, ...options }))

  const cell = month.querySelector<HTMLElement>(`[data-date="${date}"]`)
  const cards = [...day.querySelectorAll<HTMLElement>("[data-card]")]
  const header = day.querySelector<HTMLElement>("[data-part=header]")
  const monthHeight = month.offsetHeight
  const dayHeight = day.offsetHeight

  // The container follows the view that is arriving.
  const heightNow = `${frame.getBoundingClientRect().height}px`
  add(frame, { height: heightNow }, { height: `${opening ? dayHeight : monthHeight}px` }, reduced ? { duration: 1 } : { duration, delay: opening ? 0 : 60 })

  if (reduced || !cell) {
    const fade = (el: Element, shown: boolean) =>
      add(el, { opacity: shown ? 0 : 1 }, { opacity: shown ? 1 : 0 }, { duration: 150, easing: "ease" })
    fade(month, !opening)
    cards.forEach((card) => fade(card, opening))
    if (header) fade(header, opening)
  } else {
    const cellWidth = cell.offsetWidth
    const cellHeight = cell.offsetHeight
    const originX = cell.offsetLeft + cellWidth / 2
    const originY = cell.offsetTop + cell.offsetHeight / 2
    month.style.transformOrigin = `${originX}px ${originY}px`

    // The month: fades and pulls back as the posters leave it, and returns as they come home.
    add(
      month,
      opening ? { opacity: 1, transform: "scale(1)" } : { opacity: 0, transform: "scale(0.96)" },
      opening ? { opacity: 0, transform: "scale(0.96)" } : { opacity: 1, transform: "scale(1)" },
      { duration: opening ? 260 : 280, delay: opening ? 0 : 120 },
    )

    const step = cards.length > 1 ? Math.min(40, STAGGER_SPAN_MS / (cards.length - 1)) : 0
    cards.forEach((card, index) => {
      const tile = card.querySelector<HTMLElement>("[data-part=tile]")
      const text = card.querySelector<HTMLElement>("[data-part=text]")
      const scrim = card.querySelector<HTMLElement>("[data-part=scrim]")
      if (!tile || !text) return

      // Where this poster sits in the stack, as a pose relative to where it lands.
      const dx = originX - (card.offsetLeft + tile.offsetLeft + tile.offsetWidth / 2)
      const dy = originY - (card.offsetTop + tile.offsetTop + tile.offsetHeight / 2)
      // The stack tile is a 3:4 poster and the row tile is square, so the poster scales into it on both axes.
      const pose = `translate(${dx}px, ${dy}px) rotate(${stackAngle[index] ?? 0}deg) scale(${cellWidth / tile.offsetWidth}, ${cellHeight / tile.offsetHeight})`
      // Posters past the third wait behind the stack until it's their turn.
      const hidden = index >= 3 ? 0 : 1
      const delay = (opening ? index : cards.length - 1 - index) * step * (opening ? 1 : 0.75)

      add(
        tile,
        { transform: opening ? pose : "none", opacity: opening ? hidden : 1 },
        { transform: opening ? "none" : pose, opacity: opening ? 1 : hidden },
        { duration, delay },
      )
      // The front poster wears the day's number scrim in the calendar; it lifts as the poster lands.
      if (scrim) {
        add(scrim, { opacity: opening ? 1 : 0 }, { opacity: opening ? 0 : 1 }, opening ? { duration: duration * 0.8, delay } : { duration: duration * 0.6, delay: delay + duration * 0.4 })
      }
      // The row's text comes in just behind its poster, and leaves before it.
      add(text, { opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }, opening ? { duration: 220, delay: delay + 180 } : { duration: 120 })
    })

    if (header) {
      add(
        header,
        opening ? { opacity: 0, transform: "translateY(-6px)" } : { opacity: 1, transform: "none" },
        opening ? { opacity: 1, transform: "none" } : { opacity: 0, transform: "translateY(-6px)" },
        opening ? { duration: 260, delay: 140 } : { duration: 120 },
      )
    }
  }

  // Keep the calendar's top at the top of the screen, on the same curve and clock as everything above.
  const top = window.scrollY + frame.getBoundingClientRect().top - 16
  let stopScroll = () => {}
  if (opening || frame.getBoundingClientRect().top < 0) {
    if (reduced) window.scrollTo({ top, behavior: "instant" })
    else stopScroll = animateScroll(top, duration, easing)
  }

  return {
    finished: Promise.all(animations.map((animation) => animation.finished)).then(
      () => true,
      () => false, // cancelled: something newer took over
    ),
    cancel() {
      animations.forEach((animation) => animation.cancel())
      stopScroll()
      month.style.transformOrigin = ""
    },
  }
}

/* --------------------------------------------------------------------------------------------- */

function DayCell({
  day,
  date,
  events,
  lifted,
  onSelect,
  readOnly,
}: {
  day: number
  date: string
  events: readonly CalendarEvent[]
  /** This day's posters are out of the stack, being shown as cards. */
  lifted: boolean
  onSelect: (date: string) => void
  /** Draw the day without making it tappable. */
  readOnly: boolean
}) {
  if (events.length === 0) {
    return (
      <li className="flex aspect-[3/4] items-center justify-center text-body text-muted-foreground">
        <span aria-hidden="true">{day}</span>
        <span className="sr-only">{dayFormat.format(new Date(date))}, no events</span>
      </li>
    )
  }

  const stack = artFirst(events).slice(0, 3)
  const label = `${dayFormat.format(new Date(date))}, ${events.length} ${events.length === 1 ? "event" : "events"}`

  const stackAndNumber = (
    <>
          {/* Back to front, so the first event ends up on top. */}
          {[...stack].reverse().map((event, reversed) => {
            const depth = stack.length - 1 - reversed
            const lookClasses = cn(
              "absolute inset-0 size-full rounded-lg border-2 border-background shadow-sm",
              stackTilt[depth],
              lifted && "invisible",
            )
            return event.posterSrc ? (
              <Image
                key={event.title}
                src={event.posterSrc}
                alt=""
                width={96}
                height={128}
                className={cn(lookClasses, "object-cover object-[35%_center]")}
              />
            ) : (
              <PosterFallback key={event.title} title={event.title} className={lookClasses} />
            )
          })}
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-0 flex items-center justify-center rounded-lg text-body-lg-bold",
              // Light text needs a scrim over artwork; the fallback colours are light enough for dark text.
              stack[0].posterSrc ? "bg-black/40 text-white" : "text-black/70",
            )}
          >
            {day}
          </span>
    </>
  )

  return (
    <li data-date={date} className="relative aspect-[3/4]">
      {readOnly ? (
        <div role="img" aria-label={label} className="absolute inset-0 rounded-lg">
          {stackAndNumber}
        </div>
      ) : (
        <button
          type="button"
          aria-label={label}
          onClick={() => onSelect(date)}
          className="group/day absolute inset-0 cursor-pointer rounded-lg outline-none transition-press focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] motion-reduce:active:scale-100"
        >
          {stackAndNumber}
        </button>
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -end-1 -top-1.5 z-10 flex h-5 min-w-5 items-center justify-center rounded-lg bg-foreground px-1 text-xs font-bold text-background ring-2 ring-muted"
      >
        {events.length}
      </span>
    </li>
  )
}

function DayCard({ event, first, planControls, destinations }: {
  event: CalendarEvent
  first: boolean
  planControls?: EventPlanControls
  destinations?: EventPlanDestinations
}) {
  const artwork = useRef<HTMLDivElement>(null)
  // Same row as the results list: a square poster beside the title, venue and price, sized by the container.
  return (
    <li data-card className="relative grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5">
      <div ref={artwork} data-part="tile" className="relative z-10 size-10 shrink-0 overflow-hidden rounded-lg @[240px]:size-12 @[340px]:size-16">
        <EventPoster title={event.title} src={event.posterSrc} width={96} height={128} loading="eager" className="size-full object-[35%_center]" />
        {first && event.posterSrc && <span data-part="scrim" aria-hidden="true" className="absolute inset-0 bg-black/40" />}
      </div>
      <div data-part="text" className="relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 gap-y-[3px] @[340px]:gap-y-px">
        <h4 title={event.title} className="col-start-1 row-start-1 min-w-0 truncate text-xs font-semibold @[260px]:text-body-bold">{event.title}</h4>
        <p className="col-start-1 row-start-2 text-xs text-muted-foreground [overflow-wrap:anywhere] @[340px]:text-body">{event.venue}</p>
        <PriceTag className="col-span-2 row-start-3 min-w-0">
          <span className="[overflow-wrap:anywhere]">{event.priceLabel}</span>
        </PriceTag>
        <div className="col-start-2 row-span-2 row-start-1 flex">
          <a href={event.ticketHref} aria-label={`Tickets for ${event.title}`} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
            <Ticket aria-hidden="true" />
          </a>
          {destinations && !planControls ? <AddEventToPlanButton event={event} destinations={destinations} /> : (
            <EventPlanButton event={event} controls={planControls} artwork={artwork} />
          )}
        </div>
      </div>
    </li>
  )
}

/**
 * A month of events: each day shows its posters stacked, with a pill counting how many are on.
 * Tapping a day switches the view to that day's events: the posters leave the stack and land as cards,
 * and Back (or Escape) sends them home.
 */
export function EventCalendar({
  month,
  events,
  planControls,
  destinations,
  readOnly = false,
}: {
  /** The month to show, as "YYYY-MM". */
  month: string
  events: readonly CalendarEvent[]
  /** Just a picture of the month: days don't open. For beside a list that already shows the events. */
  readOnly?: boolean
  planControls?: EventPlanControls
  destinations?: EventPlanDestinations
}) {
  const [year, monthNumber] = month.split("-").map(Number)
  const first = new Date(Date.UTC(year, monthNumber - 1, 1))
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate()
  const leading = first.getUTCDay()

  const byDate = new Map<string, CalendarEvent[]>()
  for (const event of events) {
    if (!event.date.startsWith(month)) continue
    byDate.set(event.date, [...(byDate.get(event.date) ?? []), event])
  }

  /** The day whose view is mounted, `open` whether it's on its way in or out, `settled` once it's finished arriving. */
  const [date, setDate] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [settled, setSettled] = useState(false)

  const frameRef = useRef<HTMLDivElement>(null)
  const monthRef = useRef<HTMLElement>(null)
  const dayRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const run = useRef<{ id: number; current?: ReturnType<typeof playSwitch> }>({ id: 0 })

  const dayEvents = date ? artFirst(byDate.get(date) ?? []) : []

  function openDay(next: string) {
    const frame = frameRef.current
    if (!frame || date) return
    // Pin the height now: the month is about to leave the flow, and the container grows from here.
    frame.style.height = `${frame.offsetHeight}px`
    setDate(next)
    setSettled(false)
    setOpen(true)
  }

  function closeDay() {
    const frame = frameRef.current
    if (!frame || !open) return
    frame.style.height = `${frame.getBoundingClientRect().height}px`
    setSettled(false)
    setOpen(false)
  }

  // Play the switch whenever a day opens or starts to close.
  useLayoutEffect(() => {
    const frame = frameRef.current
    const monthEl = monthRef.current
    const dayEl = dayRef.current
    if (!date || !frame || !monthEl || !dayEl) return

    const id = ++run.current.id
    const handle = playSwitch(open ? "open" : "close", frame, monthEl, dayEl, date)
    run.current.current = handle
    handle.finished.then((completed) => {
      if (!completed || run.current.id !== id) return
      if (open) {
        setSettled(true)
        backRef.current?.focus({ preventScroll: true })
      } else {
        setDate(null)
        monthEl.querySelector<HTMLElement>(`[data-date="${date}"] button`)?.focus({ preventScroll: true })
      }
    })
  }, [open, date])

  // Once the new view has taken over in the layout, let go of the animations that were holding it in place.
  useLayoutEffect(() => {
    if (!settled && date) return
    run.current.current?.cancel()
    run.current.current = undefined
    if (frameRef.current) frameRef.current.style.height = ""
  }, [settled, date])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      const dialog = e.target instanceof HTMLElement ? e.target.closest('[role="dialog"]') : null
      if (e.key === "Escape" && !e.defaultPrevented && (!dialog || dialog.contains(frameRef.current))) closeDay()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  useEffect(() => () => run.current.current?.cancel(), [])

  return (
    <div data-slot="event-calendar" className="w-full max-w-chat-result">
      <div ref={frameRef} className="relative isolate overflow-hidden rounded-lg bg-muted">
        <section
          ref={monthRef}
          aria-label={monthFormat.format(first)}
          inert={open}
          className={cn("rounded-lg bg-muted p-3 sm:p-4", date ? (settled ? "hidden" : "absolute inset-x-0 top-0") : "relative")}
        >
          <h3 className="mb-3 text-title-group">{monthFormat.format(first)}</h3>
          <ol className="grid grid-cols-7 gap-x-1.5 gap-y-3 sm:gap-x-2">
            {weekdays.map((weekday) => (
              <li key={weekday} aria-hidden="true" className="pb-1 text-center text-xs font-medium text-muted-foreground uppercase">
                {weekday}
              </li>
            ))}
            {Array.from({ length: leading }, (_, i) => (
              <li key={`blank-${i}`} aria-hidden="true" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1
              const dayDate = `${month}-${String(day).padStart(2, "0")}`
              return (
                <DayCell
                  key={dayDate}
                  day={day}
                  date={dayDate}
                  events={byDate.get(dayDate) ?? []}
                  lifted={dayDate === date}
                  onSelect={openDay}
                  readOnly={readOnly}
                />
              )
            })}
          </ol>
        </section>

        {date && (
          <div
            ref={dayRef}
            role="region"
            aria-label={`${dayFormat.format(new Date(date))}, ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`}
            className={cn("@container min-w-0 p-3 sm:p-4", settled ? "relative" : "absolute inset-x-0 top-0 z-10")}
          >
            <div data-part="header" className="mb-3">
              <Button
                ref={backRef}
                variant="ghost"
                size="sm"
                onClick={closeDay}
                aria-label={`${shortDayFormat.format(new Date(date))} · ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}. Back to ${monthFormat.format(first)}`}
                className="h-auto min-h-9 justify-start gap-[7px] bg-transparent px-0.5 py-1.5 text-left text-body-bold hover:bg-transparent active:bg-transparent"
              >
                <CaretLeft aria-hidden="true" className="shrink-0" />
                <span className="whitespace-normal">
                  {shortDayFormat.format(new Date(date))} · {dayEvents.length} {dayEvents.length === 1 ? "event" : "events"}
                </span>
              </Button>
            </div>
            <ul className="grid gap-4">
              {dayEvents.map((event, index) => (
                <DayCard
                  key={`${event.title}-${event.ticketHref}`}
                  event={event}
                  first={index === 0}
                  planControls={planControls}
                  destinations={destinations}
                />
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
