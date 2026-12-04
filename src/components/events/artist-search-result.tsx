"use client"

import { useRef } from "react"
import { SpotifyLogo, Ticket } from "@phosphor-icons/react"
import { EventPlanButton, type EventPlanControls } from "@/components/events/event-plan-button"
import { PriceTag } from "@/components/events/price-tag"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import type { ArtistResult, Concert } from "@/lib/schemas"

const monthFormat = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" })
const fullDateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" })

function ConcertRow({ concert, artist, planControls }: { concert: Concert; artist: string; planControls?: EventPlanControls }) {
  const artwork = useRef<HTMLTimeElement>(null)
  const date = new Date(concert.date)
  const eventLabel = `${concert.location} on ${fullDateFormat.format(date)}`
  const title = concert.title ?? `${artist} · ${concert.location}`

  return (
    <li className="flex items-start gap-3 @[340px]:gap-4">
      <time ref={artwork} dateTime={concert.date} className="grid size-10 shrink-0 content-center justify-items-center rounded-lg bg-background @[340px]:size-12">
        <span className="text-body-bold leading-5">{monthFormat.format(date)}</span>
        <span className="text-body leading-5">{date.getUTCDate()}</span>
      </time>
      <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 gap-y-1 @[340px]:gap-y-0">
        <h4 title={concert.location} className="truncate text-body-bold">{concert.location}</h4>
        <p title={concert.venue} className="col-start-1 row-start-2 truncate text-xs text-muted-foreground @[340px]:text-body">{concert.venue}</p>
        <div className="col-start-2 row-span-2 row-start-1 flex">
          <a
            href={concert.ticketHref}
            aria-label={`Get tickets for ${eventLabel}`}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Ticket aria-hidden="true" />
          </a>
          <EventPlanButton
            event={{ title, date: concert.date, venue: concert.venue, priceLabel: concert.priceRange ?? "Price TBA", ticketHref: concert.ticketHref }}
            label={planControls ? `${title} on ${fullDateFormat.format(date)}` : eventLabel}
            controls={planControls}
            artwork={artwork}
          />
        </div>
        {concert.priceRange && <PriceTag className="col-span-2 @[340px]:mt-0.5">{concert.priceRange}</PriceTag>}
      </div>
    </li>
  )
}

/** Shows an artist and their dated concerts with ticket and plan actions. */
export function ArtistSearchResult({ artist, planControls }: { artist: ArtistResult; planControls?: EventPlanControls }) {
  return (
    <article data-slot="artist-search-result" aria-label={artist.name} className="@container w-full max-w-chat-result rounded-lg bg-muted p-3 text-foreground">
      <header className="flex items-center gap-3 @[340px]:gap-4">
        <Avatar className="size-12 @[340px]:size-14" aria-hidden="true">
          {artist.portraitSrc && <AvatarImage src={artist.portraitSrc} alt="" />}
          <AvatarFallback>{artist.name.slice(0, 1)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h3 className="text-body-lg-bold wrap-anywhere @[340px]:text-title-body">{artist.name}</h3>
          {artist.spotifyHref && (
            <a href={artist.spotifyHref} className="mt-1 inline-flex items-center gap-1 text-xs underline underline-offset-2 @[340px]:text-body">
              <SpotifyLogo size={16} weight="fill" className="shrink-0 text-spotify" aria-hidden="true" />
              View Spotify profile
            </a>
          )}
        </div>
      </header>

      <h4 className="mt-4 mb-3 text-body-bold">Concert dates</h4>
      {artist.concerts.length ? (
        <ul className="space-y-3 @[340px]:space-y-4">
          {artist.concerts.map((concert) => <ConcertRow key={concert.ticketHref} concert={concert} artist={artist.name} planControls={planControls} />)}
        </ul>
      ) : (
        <p className="text-body text-muted-foreground">No upcoming concert dates.</p>
      )}
    </article>
  )
}
