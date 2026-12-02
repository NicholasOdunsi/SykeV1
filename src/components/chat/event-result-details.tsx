"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { CaretDown } from "@phosphor-icons/react"
import { EventLineup, type LineupArtist } from "@/components/chat/event-lineup"
import { EventSources, type EventSource } from "@/components/chat/event-sources"
import { Button } from "@/components/ui/button"

export type EventDetails = {
  summary?: string
  schedule?: readonly { date?: string; label: string; description: string }[]
  lineup?: readonly LineupArtist[]
  entry?: { badge?: string; description: string }
  sources?: readonly EventSource[]
}

const monthFormat = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" })

export function EventResultDetails({ details }: { details: EventDetails }) {
  const { summary, schedule, lineup, entry, sources } = details

  if (!summary && !schedule?.length && !lineup?.length && !entry && !sources?.length) return null

  return (
    <Collapsible.Root className="mt-2">
      <Collapsible.Trigger render={<Button variant="ghost" className="group/disclosure w-full justify-between px-3 focus-visible:border-transparent focus-visible:ring-1" />}>
        <span className="group-data-[panel-open]/disclosure:hidden">View more</span>
        <span className="hidden group-data-[panel-open]/disclosure:inline">View less</span>
        <CaretDown className="size-4 group-data-[panel-open]/disclosure:rotate-180 motion-safe:transition-[rotate] motion-safe:duration-150 motion-safe:ease-out" aria-hidden="true" />
      </Collapsible.Trigger>

      <Collapsible.Panel
        data-slot="event-result-details-panel"
        className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 motion-reduce:transition-none"
      >
        <div className="mt-1 grid gap-3 rounded-[12px] border border-border bg-background p-3 text-body @[360px]:gap-4 @[360px]:p-4">
          {summary && <p className="max-w-[45ch] text-body @[360px]:text-body-lg">{summary}</p>}

          {!!schedule?.length && (
            <div>
              <h4 className="mb-2 text-body-bold @[360px]:text-body-lg-bold">Schedule</h4>
              <ol className="grid gap-3">
                {schedule.map(({ date, label, description }) => {
                  const day = date ? new Date(date) : null
                  return (
                    <li key={`${date ?? ""}-${label}`} className="flex items-center gap-3">
                      {day && !Number.isNaN(day.getTime()) && (
                        <time dateTime={date} className="grid size-10 shrink-0 content-center justify-items-center rounded-lg bg-muted @[360px]:size-11">
                          <span className="text-xs leading-3.5 text-muted-foreground">{monthFormat.format(day)}</span>
                          <strong className="text-title-body leading-5">{day.getUTCDate()}</strong>
                        </time>
                      )}
                      <div className="min-w-0">
                        <p className="text-title-group text-muted-foreground">{label}</p>
                        <p className="text-body-bold">{description}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}

          {!!lineup?.length && <EventLineup lineup={lineup} />}

          {(entry || !!sources?.length) && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-3">
              {entry && (
                <p className="flex items-baseline gap-1.5 text-muted-foreground">
                  {entry.badge && <strong className="shrink-0 rounded-full bg-muted px-1.5 text-body-bold text-foreground">{entry.badge}</strong>}
                  <span>{entry.description}</span>
                </p>
              )}
              {!!sources?.length && <EventSources sources={sources} />}
            </div>
          )}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
