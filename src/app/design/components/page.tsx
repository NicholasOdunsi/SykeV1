import type { Metadata } from "next"
import { Plus, Ticket } from "@phosphor-icons/react/ssr"
import { ArtistSearchResult } from "@/components/chat/artist-search-result"
import { MultipleEventResults } from "@/components/chat/multiple-event-results"
import { SingleEventResult } from "@/components/chat/single-event-result"
import { SykeReply } from "@/components/chat/syke-reply"
import { UserMessage } from "@/components/chat/user-message"
import { ComposerDemo } from "@/components/design/composer-demo"
import { PageHeader } from "@/components/design/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { davidoExample } from "@/lib/mocks/artists"
import { eventExample, eventGroups, sykeReplyExample } from "@/lib/mocks/events"

export const metadata: Metadata = { title: "Components" }

function Block({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="py-6 first:pt-0 sm:py-8">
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

        <Block title="Artist search result">
          <ArtistSearchResult artist={davidoExample} />
        </Block>

        <Block title="Badge">
          <Badge>Free</Badge>
          <Badge variant="secondary">Selling fast</Badge>
          <Badge variant="outline">Music</Badge>
          <Badge variant="ghost">Draft</Badge>
        </Block>

        <Block title="Input and switch">
          <Input className="max-w-xs" placeholder="Events in Nigeria this December…" />
          <label className="flex items-center gap-2 text-body">
            <Switch defaultChecked /> Event reminders
          </label>
        </Block>

        <Block title="Card">
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Lagos Sunset Sessions</CardTitle>
              <CardDescription>Sat 26 Dec · 4 PM · Landmark Beach, Oniru</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-body-bold">from ₦15,000</span>
              <Button size="sm">Add to plan</Button>
            </CardContent>
          </Card>
        </Block>

        <Block title="Skeleton" note="Loading placeholder.">
          <div className="flex w-full max-w-sm items-center gap-3">
            <Skeleton className="size-14 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </Block>
      </div>
    </>
  )
}
