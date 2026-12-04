import type { Metadata } from "next"
import { Plus, Ticket } from "@phosphor-icons/react/ssr"
import { PosterFallback } from "@/components/events/poster-fallback"
import { EventCalendar } from "@/components/events/event-calendar"
import { EventDirections } from "@/components/maps/event-directions"
import { EventComparison } from "@/components/events/event-comparison"
import { EventTicketTypes } from "@/components/events/event-ticket-types"
import { EventRideOptions } from "@/components/events/event-ride-options"
import { EventLineupResult } from "@/components/events/event-lineup-result"
import { EventSourcesResult } from "@/components/events/event-sources-result"
import { EventMap } from "@/components/maps/event-map"
import { ArtistSearchResult } from "@/components/events/artist-search-result"
import { MultipleEventResults } from "@/components/events/multiple-event-results"
import { ChatPlanDemo } from "@/components/design/chat-plan-demo"
import { NewPlanDemo } from "@/components/design/new-plan-demo"
import { PlanCard } from "@/components/events/plan-card"
import { SingleEventResult } from "@/components/events/single-event-result"
import { SykeReply } from "@/components/chat/syke-reply"
import { UserMessage } from "@/components/chat/user-message"
import { ComposerDemo } from "@/components/design/composer-demo"
import { PageHeader } from "@/components/design/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { davidoExample } from "@/lib/mocks/artists"
import { eventComparisonExample } from "@/lib/mocks/comparison"
import { discoverPlanExamples, planExamples, weekendPlanExample } from "@/lib/mocks/plans"
import { PLANS_ENABLED } from "@/lib/plans-feature"
import { ticketTypesExample, ticketTypesLong, ticketTypesPending, ticketTypesSingle } from "@/lib/mocks/tickets"
import { eventCalendarEvents, eventDirections, eventExample, eventGroups, eventLineupExample, eventMapPins, eventRideOptions, eventSourcesExample, sykeReplyExample } from "@/lib/mocks/events"

export const metadata: Metadata = { title: "Components" }

function Block({ id, title, note, children }: { id?: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="py-6 first:pt-0 sm:py-8">
      <h2 className="text-title-body sm:text-title-subsection">{title}</h2>
      {note && <p className="mt-1 text-body text-g200">{note}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl border border-g30 bg-g10 p-4 sm:mt-5 sm:p-6">{children}</div>
    </section>
  )
}

const sizes = [
  { size: "lg", icon: "icon-lg", name: "Large", spec: "48px · 16px bold · 24px sides" },
  { size: "default", icon: "icon", name: "Default", spec: "40px · 14px bold · 20px sides" },
  { size: "sm", icon: "icon-sm", name: "Small", spec: "32px · 14px bold · 16px sides" },
] as const

export default function ComponentsPage() {
  return (
    <>
      <PageHeader title="Components">
        The base building blocks from shadcn/ui. They already use the Syke colors and DM Sans. The Syke shapes
        (button, card and chat styling) come next, so treat these as the starting point.
      </PageHeader>
      <div className="divide-y divide-g30">
        <Block title="Button" note="Three sizes. Large is for primary actions, default for most things, small for inside cards and rows. Motion: pressing scales to 0.97 over 160ms with a strong ease-out, colors change over 150ms, and reduced motion drops the scale.">
          <div className="w-full space-y-6">
            {sizes.map((z) => (
              <div key={z.size} className="grid items-center gap-4 sm:grid-cols-[150px_1fr]">
                <div>
                  <div className="text-title-group">{z.name}</div>
                  <div className="text-body text-g200">{z.spec}</div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size={z.size}>Get tickets</Button>
                  <Button size={z.size} variant="secondary">Save</Button>
                  <Button size={z.size} variant="outline">Compare</Button>
                  <Button size={z.size} variant="ghost">Cancel</Button>
                  <Button size={z.size}>
                    <Ticket data-icon="inline-start" /> With icon
                  </Button>
                  <Button size={z.icon} aria-label="Add to plan">
                    <Plus />
                  </Button>
                  <Button size={z.size} disabled>Disabled</Button>
                </div>
              </div>
            ))}
            <div className="grid items-center gap-4 border-t border-g30 pt-6 sm:grid-cols-[150px_1fr]">
              <div>
                <div className="text-title-group">Link</div>
                <div className="text-body text-g200">Inline text action</div>
              </div>
              <div>
                <Button variant="link">Learn more</Button>
              </div>
            </div>
          </div>
        </Block>

        <Block
          id="thinking"
          title="Composer and Syke thinking"
          note="Send a message to preview thinking, web search and checking ticket details. Use Stop to end the preview."
        >
          <ComposerDemo replyExample={sykeReplyExample} eventExample={eventExample} />
        </Block>

        <Block title="User message">
          <div className="w-full">
            <UserMessage text="What's is the best event happening in the December?" />
          </div>
        </Block>

        <Block title="Syke reply">
          <SykeReply text={sykeReplyExample} />
        </Block>

        <Block id="single-event" title="Single event result">
          <SingleEventResult event={eventExample} />
        </Block>

        <Block title="Multiple event results">
          <MultipleEventResults groups={eventGroups} />
        </Block>

        {PLANS_ENABLED && <Block id="plan-card" title="Plan card" note="Save a suggested plan to your plans, or open its timeline with View plan.">
          <ChatPlanDemo plan={weekendPlanExample} />
          <ChatPlanDemo plan={planExamples[0]} initiallySaved />
        </Block>}

        {PLANS_ENABLED && <Block id="new-plan" title="New plan dialog" note="A name, a colour, public or private, and who to invite. It is a bottom sheet on a phone and a centred dialog from sm up. Try it: the plan you make shows below.">
          <NewPlanDemo />
        </Block>}

        {PLANS_ENABLED && <Block id="plan-frame" title="Plan frame" note="A plan by someone else in the Plans tab: three posters in one frame, then its name, its curator and its number of events. Tap one to open it.">
          <div className="grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {discoverPlanExamples.map((plan) => <PlanCard key={plan.id} plan={plan} variant="frame" className="max-w-none" />)}
            <PlanCard plan={{ ...discoverPlanExamples[1], name: "Big nights at Detty Village and everything after, all the way into the new year" }} variant="frame" className="max-w-none" />
            <PlanCard plan={planExamples[2]} variant="frame" className="max-w-none" />
          </div>
        </Block>}

        {PLANS_ENABLED && <Block id="plan-cover" title="Plan cover" note="How your own plans show in the Plans tab, as a carousel: the name, how many events and which days, and its event posters fanned out, on a tint from the plan’s category. An event with no poster gets a generated tile. Tap one to open it.">
          <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {planExamples.map((plan) => <PlanCard key={plan.id} plan={plan} variant="banner" />)}
            {discoverPlanExamples.map((plan) => <PlanCard key={plan.id} plan={plan} variant="banner" />)}
            <PlanCard plan={{ ...planExamples[0], name: "Detty December with everyone I met at every single show this year" }} variant="banner" />
          </div>
        </Block>}

        <Block id="event-lineup" title="Event lineup">
          <EventLineupResult result={eventLineupExample} />
        </Block>

        <Block id="event-sources" title="Event sources">
          <EventSourcesResult result={eventSourcesExample} />
        </Block>

        <Block title="Poster fallback" note="Stands in when an event has no poster. The colour is picked from the title, so each event keeps its own.">
          {["Davido", "Simi Live", "Lagos Biennial", "Aso-Oke Festival", "Waje", "Victony", "Elite Fest", "Flytime Fest"].map((title) => (
            <PosterFallback key={title} title={title} className="aspect-[3/4] w-20 rounded-lg" />
          ))}
        </Block>

        <Block id="comparison" title="Event comparison" note="Choose an event in either column to compare its poster, price, venue, date and ticket link.">
          <EventComparison comparison={eventComparisonExample} />
        </Block>

        <Block title="Event ticket types" note="Each type drawn as a ticket. Stubs size to the widest price, so none is clipped; long lists fold.">
          <div className="grid w-full items-start gap-6 lg:grid-cols-2">
            <EventTicketTypes {...ticketTypesExample} />
            <EventTicketTypes {...ticketTypesLong} />
            <EventTicketTypes {...ticketTypesPending} />
            <EventTicketTypes {...ticketTypesSingle} />
          </div>
        </Block>

        <Block title="Event calendar" note="Posters stacked on each day, with a pill for how many events are on.">
          <EventCalendar month="2026-12" events={eventCalendarEvents} />
        </Block>

        <Block title="Event map" note="Poster pins; tap one for details, or expand for the full screen.">
          <EventMap pins={eventMapPins} />
        </Block>

        <Block title="Event directions" note="The route and trip time, then ways to get there.">
          <div className="w-full max-w-chat-result space-y-3">
            <EventDirections directions={eventDirections} />
            <EventRideOptions options={eventRideOptions} summary={`${eventDirections.minutes} min by car`} />
          </div>
        </Block>

        <Block title="Artist search result">
          <ArtistSearchResult artist={davidoExample} />
        </Block>

        <Block title="Badge">
          <Badge>Free</Badge>
          <Badge variant="secondary">Selling fast</Badge>
          <Badge variant="outline">Music</Badge>
          <Badge variant="ghost">Draft</Badge>
        </Block>
      </div>
    </>
  )
}
