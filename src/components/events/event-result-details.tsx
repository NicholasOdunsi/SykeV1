"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { CaretDown } from "@phosphor-icons/react"
import { EventLineupDisclosure } from "@/components/events/event-lineup-disclosure"
import { EventSourceLinks } from "@/components/events/event-source-links"
import { Button } from "@/components/ui/button"
import type { EventResult } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const weekdayFormat = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" })

/**
 * "View more" on an event card: what the top of the card doesn't already say. The date, venue, time and
 * price are up there, so they aren't repeated; this holds the summary, each day's sound, the entry rule,
 * the lineup folded to one row, and the sources as links. Whatever isn't in the data is left out.
 */
export function EventResultDetails({ event }: { event: EventResult }) {
  const { details } = event
  if (!details) return null

  const { summary, schedule, lineup, entry, sources } = details
  const hasContent = summary || schedule?.length || lineup?.length || entry || sources?.length
  if (!hasContent) return null

  // A day gets its weekday only when its date is a real one; otherwise the published label stands in.
  const days =
    schedule?.map((item) => {
      const parsed = item.date ? new Date(item.date) : null
      const weekday = parsed && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === item.date ? weekdayFormat.format(parsed) : undefined
      return { ...item, weekday }
    }) ?? []

  return (
    <Collapsible.Root className="mt-2">
      <Collapsible.Trigger render={<Button variant="ghost" className="group/disclosure w-full justify-between px-3 focus-visible:border-transparent focus-visible:ring-1 active:not-aria-[haspopup]:scale-100" />}>
        <span className="group-data-[panel-open]/disclosure:hidden">View more</span>
        <span className="hidden group-data-[panel-open]/disclosure:inline">View less</span>
        <CaretDown className="size-4 group-data-[panel-open]/disclosure:rotate-180" aria-hidden="true" />
      </Collapsible.Trigger>

      <Collapsible.Panel
        data-slot="event-result-details-panel"
        className="h-(--collapsible-panel-height) overflow-hidden data-starting-style:h-0 data-ending-style:h-0 motion-safe:transition-[height] motion-safe:duration-160 motion-safe:ease-out motion-safe:data-ending-style:duration-200 motion-safe:data-ending-style:ease-in-out"
      >
        <div className="mt-1 grid grid-cols-1 gap-2">
          {(summary || days.length > 0 || entry) && (
            <div className="min-w-0 rounded-inner bg-background p-3 [overflow-wrap:anywhere] @[340px]:p-4">
              {summary && <p className="text-body text-foreground @[340px]:text-body-lg">{summary}</p>}
              {days.length > 0 && (
                <ul aria-label="Schedule" className={cn("flex flex-wrap gap-1.5", summary && "mt-3")}>
                  {days.map(({ date, label, description, weekday }) => (
                    <li key={`${date ?? ""}-${label}`} className="flex max-w-full min-w-0 flex-wrap items-baseline gap-x-1.5 rounded-inner bg-muted px-2.5 py-1 text-xs">
                      {weekday ? <time dateTime={date} className="text-muted-foreground">{weekday}</time> : <span className="text-muted-foreground">{label}</span>}
                      <span className="min-w-0 font-medium">{description}</span>
                    </li>
                  ))}
                </ul>
              )}
              {entry && (
                <p className={cn("flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-xs text-muted-foreground", (summary || days.length > 0) && "mt-3")}>
                  {entry.badge && <strong className="rounded-full bg-muted px-1.5 text-foreground">{entry.badge}</strong>}
                  <span className="min-w-0">{entry.description}</span>
                </p>
              )}
            </div>
          )}

          {!!lineup?.length && <EventLineupDisclosure lineup={lineup} />}
          {!!sources?.length && <EventSourceLinks sources={sources} />}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
