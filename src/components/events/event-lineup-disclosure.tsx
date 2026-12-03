"use client"

import { Collapsible } from "@base-ui/react/collapsible"
import { CaretDown } from "@phosphor-icons/react"
import { EventLineup } from "@/components/events/event-lineup"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { LineupArtist } from "@/lib/schemas"

/**
 * The lineup folded into one row: a stack of the first few portraits, the first three names and a
 * "+N", which opens into the full grid. Long lineups stay short until someone asks for them.
 */
export function EventLineupDisclosure({ lineup, title = "Announced lineup" }: { lineup: readonly LineupArtist[]; title?: string }) {
  if (lineup.length === 0) return null

  const names = lineup.slice(0, 3).map(({ name }) => name).join(", ")
  const more = lineup.length - 3

  return (
    <Collapsible.Root data-slot="event-lineup-disclosure" className="min-w-0 rounded-inner bg-background p-3 @[340px]:p-4">
      <Collapsible.Trigger className="group/lineup -m-1.5 flex w-[calc(100%+0.75rem)] cursor-pointer items-center gap-2 rounded-inner p-1.5 text-start outline-none transition-surface hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 @[340px]:gap-3">
        <span aria-hidden="true" className="flex shrink-0">
          {lineup.slice(0, 3).map(({ name, portraitSrc }) => (
            <Avatar key={name} className="size-7 -ms-2 ring-2 ring-background first:ms-0 @[340px]:size-9">
              {portraitSrc && <AvatarImage src={portraitSrc} alt="" />}
              <AvatarFallback>{name.slice(0, 1)}</AvatarFallback>
            </Avatar>
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-bold [overflow-wrap:anywhere]">{title}</span>
          <span className="flex items-baseline text-xs text-muted-foreground">
            <span className="min-w-0 truncate" title={names}>{names}</span>
            {more > 0 && <span className="ms-1 shrink-0">{` +${more}`}</span>}
          </span>
        </span>
        <CaretDown className="size-4 shrink-0 text-muted-foreground group-data-[panel-open]/lineup:rotate-180 motion-safe:transition-[rotate] motion-safe:duration-150 motion-safe:ease-out" aria-hidden="true" />
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 motion-reduce:transition-none">
        <div className="pt-4">
          <EventLineup lineup={lineup} title={title} showTitle={false} />
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
