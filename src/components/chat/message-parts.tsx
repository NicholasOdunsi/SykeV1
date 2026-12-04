import { SykeReply } from "@/components/chat/syke-reply"
import type { EventPlanDestinations } from "@/components/events/add-event-to-plan-button"
import { ArtistSearchResult } from "@/components/events/artist-search-result"
import { EventCalendar } from "@/components/events/event-calendar"
import { EventComparison } from "@/components/events/event-comparison"
import type { EventPlanControls } from "@/components/events/event-plan-button"
import { EventRideOptions } from "@/components/events/event-ride-options"
import { EventTicketTypes } from "@/components/events/event-ticket-types"
import { EventLineupResult } from "@/components/events/event-lineup-result"
import { EventSourcesResult } from "@/components/events/event-sources-result"
import { MultipleEventResults } from "@/components/events/multiple-event-results"
import { PlanCard } from "@/components/events/plan-card"
import { SavePlanButton } from "@/components/events/save-plan-button"
import { SingleEventResult } from "@/components/events/single-event-result"
import { EventDirections } from "@/components/maps/event-directions"
import { EventMap } from "@/components/maps/event-map"
import { PLANS_ENABLED } from "@/lib/plans-feature"
import type { ChatPart, PlanSummary } from "@/lib/schemas"

type PlanActions = {
  onSavePlan?: (plan: PlanSummary) => void
  savedPlanIds?: ReadonlySet<string>
  destinations?: EventPlanDestinations
  planControls?: EventPlanControls
}

function Part({ part, onSavePlan, savedPlanIds, destinations, planControls }: { part: ChatPart } & PlanActions) {
  switch (part.type) {
    case "text":
      return <SykeReply text={part.text} />
    case "event":
      return <SingleEventResult event={part.event} planControls={planControls} />
    case "lineup":
      return <EventLineupResult result={part} />
    case "sources":
      return <EventSourcesResult result={part} />
    case "event-list":
      return <MultipleEventResults groups={part.groups} planControls={planControls} />
    case "plan": {
      if (!PLANS_ENABLED) return null
      const saved = savedPlanIds?.has(part.plan.id) ?? false
      return (
        <PlanCard
          plan={part.plan}
          showViewAction
          footer={onSavePlan && <SavePlanButton saved={saved} onSave={() => onSavePlan(part.plan)} />}
          onRemix={onSavePlan}
          destinations={destinations}
        />
      )
    }
    case "calendar":
      return <EventCalendar month={part.month} events={part.events} planControls={planControls} />
    case "map":
      return <EventMap pins={part.pins} label={part.label} planControls={planControls} />
    case "artist":
      return <ArtistSearchResult artist={part.artist} planControls={planControls} />
    case "tickets":
      return <EventTicketTypes tickets={part.tickets} href={part.href} source={part.source} />
    case "comparison":
      return <EventComparison comparison={part} />
    case "directions":
      return <EventDirections directions={part.directions} />
    case "rides":
      return <EventRideOptions options={part.options} summary={part.summary} />
  }
}

/**
 * One reply from Syke, drawn: its words and cards in the order they came. This is the only place
 * that knows which component shows which kind of part, so a new card is one case here and one
 * schema in `lib/schemas.ts`. On a phone it keeps a margin on the right, so Syke's side of the
 * conversation doesn't run edge to edge. The `switch` has no default on purpose: TypeScript flags a part type
 * that has no card.
 */
export function MessageParts({ parts, ...actions }: { parts: readonly ChatPart[] } & PlanActions) {
  return (
    <div data-slot="message-parts" className="flex flex-col items-start gap-3 me-8 md:me-0">
      {parts.map((part, index) => (
        <Part key={index} part={part} {...actions} />
      ))}
    </div>
  )
}
