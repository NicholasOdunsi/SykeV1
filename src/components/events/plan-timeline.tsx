import { Info, Ticket } from "@phosphor-icons/react/ssr"
import { AddEventToPlanButton, type EventPlanDestinations } from "@/components/events/add-event-to-plan-button"
import { EventPoster } from "@/components/events/event-poster"
import { PlanContributorAvatar } from "@/components/events/plan-contributor-avatar"
import { SaveToPlanButton } from "@/components/events/save-to-plan-button"
import { buttonVariants } from "@/components/ui/button"
import type { CalendarEvent, EventDateGroup } from "@/lib/schemas"
import { cn } from "@/lib/utils"

// Module-level, UTC: an ISO day must never shift with the viewer's time zone.
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

export function groupEventsByDate(events: readonly CalendarEvent[]) {
  const groups = new Map<string, EventDateGroup>()
  for (const event of events) {
    const group = groups.get(event.date)
    if (group) group.events.push(event)
    else groups.set(event.date, { date: event.date, events: [event] })
  }
  return [...groups.values()].sort((left, right) => left.date.localeCompare(right.date))
}

/**
 * A plan's events by date, with contributor badges on the posters and event actions beside each title.
 */
export function PlanTimeline({ events, destinations, onRemoveEvent }: {
  events: readonly CalendarEvent[]
  destinations?: EventPlanDestinations
  onRemoveEvent?: (event: CalendarEvent) => void
}) {
  return (
    <ol
      aria-label="Events by date"
      className="relative space-y-8 before:absolute before:start-1.5 before:top-6 before:bottom-0 before:border-s before:border-dashed before:border-input"
    >
      {groupEventsByDate(events).map(({ date, events: day }) => (
        <li key={date} className="relative ms-1.5 ps-5">
          <span aria-hidden="true" className="absolute start-[-5px] top-2 size-3 rounded-full bg-foreground" />
          <h3 className="text-body-lg-bold"><time dateTime={date}>{dateFormat.format(new Date(date))}</time></h3>
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-2">
            {day.map((event) => {
              const datedEvent = { ...event, date }
              const aspect = event.posterAspect ?? 1
              const wide = Boolean(event.posterSrc) && aspect > 1
              const imageWidth = wide ? 960 : 480
              const ticketLabel = event.ticketHrefIsListing ? "Event details" : "Buy ticket"

              return (
                <li key={`${event.title}-${event.ticketHref}`} className={cn("min-w-0", wide && "col-span-full")}>
                  <div className="relative">
                    <a
                      href={event.ticketHref}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${event.ticketHrefIsListing ? "Event details" : "Tickets"} for ${event.title}`}
                      title={event.addedBy ? `Added by ${event.addedBy}` : undefined}
                      className="block overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-[scale] motion-safe:duration-150 motion-safe:active:scale-[0.98]"
                    >
                      <EventPoster
                        title={event.title}
                        src={event.posterSrc}
                        width={imageWidth}
                        height={wide ? Math.max(1, Math.round(imageWidth / aspect)) : 600}
                        sizes={wide ? "(min-width: 1024px) 500px, 100vw" : "(min-width: 1024px) 250px, 50vw"}
                        className={cn("h-auto w-full", wide ? "object-contain" : "aspect-[4/5]")}
                      />
                    </a>
                    {event.addedBy && (
                      <div className="pointer-events-none absolute end-1.5 top-1.5">
                        <PlanContributorAvatar contributor={event.addedBy} label={`Added by ${event.addedBy}`} />
                      </div>
                    )}
                  </div>
                  <div className="mt-1.5 flex min-h-7 items-center gap-0.5 sm:gap-1">
                    <p title={event.title} className="min-w-0 flex-1 truncate text-body-bold">{event.title}</p>
                    <div className="flex shrink-0 items-center">
                      {event.ticketHref && (
                        <a
                          href={event.ticketHref}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${ticketLabel}: ${event.title}`}
                          title={ticketLabel}
                          className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "h-7 w-6 sm:size-7" })}
                        >
                          {event.ticketHrefIsListing ? <Info aria-hidden="true" /> : <Ticket aria-hidden="true" />}
                        </a>
                      )}
                      {onRemoveEvent ? (
                        <SaveToPlanButton
                          label={event.title}
                          actionLabel={`Remove ${event.title} from this plan`}
                          title="Remove from this plan"
                          className="h-7 w-6 sm:size-7"
                          saved
                          onSavedChange={() => onRemoveEvent(datedEvent)}
                        />
                      ) : destinations && <AddEventToPlanButton event={datedEvent} destinations={destinations} />}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </li>
      ))}
    </ol>
  )
}
