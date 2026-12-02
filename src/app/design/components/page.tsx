import type { Metadata } from "next"
import { Plus, Ticket } from "@phosphor-icons/react/ssr"
import { PosterFallback } from "@/components/chat/poster-fallback"
import { EventCalendar } from "@/components/chat/event-calendar"
import { EventDirections } from "@/components/chat/event-directions"
import { EventComparison } from "@/components/chat/event-comparison"
import { EventTicketTypes } from "@/components/chat/event-ticket-types"
import { EventRideOptions } from "@/components/chat/event-ride-options"
import { EventLineup } from "@/components/chat/event-lineup"
import { EventMap } from "@/components/chat/event-map"
import { ArtistSearchResult } from "@/components/chat/artist-search-result"
import { MultipleEventResults } from "@/components/chat/multiple-event-results"
import { SingleEventResult } from "@/components/chat/single-event-result"
import { SykeReply } from "@/components/chat/syke-reply"
import { UserMessage } from "@/components/chat/user-message"
import { ComposerDemo } from "@/components/design/composer-demo"
import { PageHeader } from "@/components/design/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { davidoExample } from "@/lib/mocks/artists"
import { eventComparisonExample } from "@/lib/mocks/comparison"
import { ticketTypesExample, ticketTypesLong, ticketTypesPending, ticketTypesSingle } from "@/lib/mocks/tickets"
import { eventCalendarEvents, eventDirections, eventExample, eventGroups, eventMapPins, eventRideOptions, sykeReplyExample } from "@/lib/mocks/events"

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
          title="Composer"
          note="Enter sends, Shift+Enter adds a line, and the send button becomes Stop while the assistant is answering."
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

        <Block title="Single event result">
          <SingleEventResult event={eventExample} />
        </Block>

        <Block title="Multiple event results">
          <MultipleEventResults groups={eventGroups} />
        </Block>

        <Block title="Event lineup" note="Announced artists, on its own or inside the event details.">
          <div className="w-full max-w-chat-result">
            <EventLineup lineup={eventExample.details.lineup} />
          </div>
        </Block>

        <Block title="Poster fallback" note="Stands in when an event has no poster. The colour is picked from the title, so each event keeps its own.">
          {["Davido", "Simi Live", "Lagos Biennial", "Aso-Oke Festival", "Waje", "Victony", "Elite Fest", "Flytime Fest"].map((title) => (
            <PosterFallback key={title} title={title} className="aspect-[3/4] w-20 rounded-lg" />
          ))}
        </Block>

        <Block id="comparison" title="Event comparison" note="Two events side by side, with icons for labels. The pickers choose any two of the four; missing facts say so.">
          <EventComparison {...eventComparisonExample} />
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
