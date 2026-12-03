"use client"

import type { ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { CalendarDots, Headphones, MicrophoneStage, Sparkle, Sun, Ticket, User, X } from "@phosphor-icons/react"
import { EventPoster } from "@/components/events/event-poster"
import { MultipleEventResults } from "@/components/events/multiple-event-results"
import { PlanBanner } from "@/components/events/plan-banner"
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { CalendarEvent, EventDateGroup, PlanDiscovery, PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const categoryIcons = {
  Weekend: CalendarDots,
  Nightlife: Headphones,
  "Day events": Sun,
  Culture: Sparkle,
  "Live music": MicrophoneStage,
}

const posterPositions = [
  ["start-1/2 top-[13%] w-[58%] -translate-x-1/2 -rotate-3"],
  ["end-[12%] top-[24%] z-10 -rotate-4", "start-[13%] top-[17%] -rotate-9"],
  ["end-[8%] top-[24%] z-10 -rotate-4", "start-[6%] top-[26%] -rotate-9", "start-[29%] top-[10%] -z-10 rotate-5"],
]

function groupEvents(events: readonly CalendarEvent[]) {
  const groups = new Map<string, EventDateGroup>()
  for (const event of events) {
    const group = groups.get(event.date)
    if (group) group.events.push(event)
    else groups.set(event.date, { date: event.date, events: [event] })
  }
  return [...groups.values()].sort((left, right) => left.date.localeCompare(right.date))
}

function PlanPosters({ events, eventCount }: { events: readonly CalendarEvent[]; eventCount: number }) {
  const preview = events.slice(0, 3)
  const remaining = eventCount - preview.length
  const positions = posterPositions[preview.length - 1]
  return (
    <div data-slot="plan-posters" aria-hidden="true" className="pointer-events-none relative isolate mb-2 h-[51cqw] min-h-27">
      {preview.length === 0 ? (
        <div className="absolute inset-0 grid content-center justify-items-center gap-1.5 text-xs text-muted-foreground">
          <Ticket size={24} weight="thin" aria-hidden="true" />
          No event previews
        </div>
      ) : preview.map((event, index) => (
        <EventPoster
          key={`${event.date}-${event.title}`}
          title={event.title}
          src={event.posterSrc}
          width={240}
          height={192}
          className={cn(
            "absolute aspect-[5/4] h-auto w-[48%] rounded-inner object-cover object-[center_35%] shadow-md",
            positions?.[index],
          )}
        />
      ))}
      {preview.length > 0 && remaining > 0 && (
        <span className="absolute end-[2%] top-1/2 z-20 grid min-h-6 min-w-6 -translate-y-1/2 place-items-center rounded-full bg-foreground px-1.5 text-xs font-medium text-background">
          +{remaining}
        </span>
      )}
    </div>
  )
}

function Collaborators({ plan }: { plan: PlanSummary }) {
  const people = plan.collaborators?.slice(0, Math.min(plan.memberCount, 3)) ?? []
  return (
    <div className="flex min-w-0 items-center gap-2">
      <AvatarGroup aria-hidden="true" className="-space-x-1.5 *:data-[slot=avatar]:size-4 *:data-[slot=avatar]:ring-muted @[340px]:*:data-[slot=avatar]:size-5">
        {people.length === 0 ? (
          <Avatar size="sm">
            <AvatarFallback><User size={11} aria-hidden="true" /></AvatarFallback>
          </Avatar>
        ) : people.map((person, index) => (
          <Avatar size="sm" key={`${person.name}-${index}`}>
            {person.portraitSrc && <AvatarImage src={person.portraitSrc} alt="" />}
            <AvatarFallback>{person.name.trim().slice(0, 1).toLocaleUpperCase()}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      <span className="whitespace-nowrap">{plan.memberCount} {plan.memberCount === 1 ? "contributor" : "contributors"}</span>
    </div>
  )
}

/** Previews the plan in chat or My plans, with one shared itinerary. */
export function PlanCard({ plan, actions, className, variant = "stack" }: {
  plan: PlanSummary | PlanDiscovery
  actions?: ReactNode
  className?: string
  variant?: "stack" | "banner"
}) {
  const Icon = plan.category ? categoryIcons[plan.category] : CalendarDots
  const events = plan.events ?? []
  const eventCount = `${plan.eventCount} ${plan.eventCount === 1 ? "event" : "events"}`
  return (
    <Dialog.Root>
      <article data-slot="plan-card" className={cn("@container flex w-full max-w-chat-result flex-col", className)}>
        <div className="relative isolate flex flex-1 flex-col rounded-lg">
          {variant === "banner" ? <PlanBanner plan={plan} /> : (
            <div className="flex flex-1 flex-col rounded-lg bg-muted p-3 text-foreground @[320px]:p-4">
              <header>
                <h3 title={plan.name} className="line-clamp-2 min-w-0 text-title-body [overflow-wrap:anywhere] @[320px]:text-title-subsection">{plan.name}</h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon weight="regular" aria-hidden="true" className="size-3.5" />
                  {eventCount}
                </p>
              </header>
              <PlanPosters events={events} eventCount={plan.eventCount} />
              <div className="mt-auto text-xs text-muted-foreground">
                <Collaborators plan={plan} />
              </div>
            </div>
          )}
          <Dialog.Trigger
            aria-label={`Open ${plan.name}`}
            className="absolute inset-0 z-20 cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          />
        </div>
        {actions && <div className="mt-2">{actions}</div>}
      </article>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-70 bg-g900/40" />
        <Dialog.Popup className="fixed start-1/2 top-1/2 z-70 max-h-[85dvh] w-[calc(100%-2rem)] max-w-md -translate-1/2 overflow-auto rounded-lg border border-border bg-background p-4 shadow-lg outline-none">
          <div className="mb-2 flex items-start justify-between gap-2">
            <Dialog.Title className="text-title-body [overflow-wrap:anywhere]">{plan.name}</Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon-sm" aria-label="Close plan" />}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mb-3 text-body text-muted-foreground">
            {"description" in plan ? plan.description : `${eventCount} · ${plan.memberCount} ${plan.memberCount === 1 ? "person" : "people"}`}
          </Dialog.Description>
          {events.length > 0 ? <MultipleEventResults groups={groupEvents(events)} /> : (
            <p className="text-body text-muted-foreground">
              {plan.eventCount > 0 ? "Event details are unavailable." : "This plan has no events yet."}
            </p>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
