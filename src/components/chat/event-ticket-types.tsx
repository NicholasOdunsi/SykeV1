"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import { CaretDown } from "@phosphor-icons/react"
import { EventSources, type EventSource } from "@/components/chat/event-sources"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export type TicketType = {
  name: string
  /** What it includes, a line or two: "First 500 buyers". */
  perks?: readonly string[]
  /** In whole currency units. Leave out when there's no price yet, and say why in `priceLabel`. */
  price?: number
  /** Shown in place of a price: "On request", "Price TBA". */
  priceLabel?: string
  /** A word under the price: "per day", "both days". */
  priceNote?: string
  status?: "available" | "selling-fast" | "sold-out"
}

const STUB_MIN = 96

const priceText = (ticket: TicketType, currency: string) =>
  ticket.price == null ? (ticket.priceLabel ?? "Price TBA") : formatPrice(ticket.price, currency)

function Ticket({ ticket, currency }: { ticket: TicketType; currency: string }) {
  const soldOut = ticket.status === "sold-out"

  return (
    <li data-slot="ticket-type" data-status={ticket.status ?? "available"} className="drop-shadow-[0_1px_1px_rgb(0_0_0/0.06)]">
      <div className={cn("ticket-cut flex min-h-19 items-stretch rounded-lg", soldOut ? "bg-g30 text-g500" : "bg-background text-foreground")}>
        <div className="grid min-w-0 flex-1 content-center gap-0.5 py-3 ps-5 pe-2">
          <h4 className="text-body-lg-bold">{ticket.name}</h4>
          {!!ticket.perks?.length && <p className={cn("text-xs", soldOut ? "text-g500" : "text-muted-foreground")}>{ticket.perks.join(" · ")}</p>}
          {ticket.status === "selling-fast" && <Badge className="mt-1 justify-self-start">Selling fast</Badge>}
          {soldOut && <Badge variant="outline" className="mt-1 justify-self-start bg-background text-muted-foreground">Sold out</Badge>}
        </div>
        <div className="my-3 flex w-(--stub) shrink-0 flex-col items-center justify-center gap-0.5 border-s-2 border-dashed border-border px-2 text-center">
          <span className="sr-only">Price: </span>
          <span data-part="price" className={cn("text-body-lg-bold whitespace-nowrap tabular-nums", soldOut && "font-medium line-through")}>
            {priceText(ticket, currency)}
          </span>
          {ticket.priceNote && <span className={cn("text-xs", soldOut ? "text-g500" : "text-muted-foreground")}>{ticket.priceNote}</span>}
        </div>
      </div>
    </li>
  )
}

/**
 * What kinds of ticket an event has: each one drawn as a ticket, with its price on the stub. It's
 * informational, with one button to the organiser's ticket page, because choosing here can't carry
 * into their checkout. The stubs are all as wide as the widest price, so the perforations line up and
 * no price is ever clipped. Long lists show the first few and fold the rest.
 */
export function EventTicketTypes({
  tickets,
  href,
  source,
  currency = "₦",
  limit = 4,
}: {
  tickets: readonly TicketType[]
  /** The organiser's ticket page. */
  href: string
  /** Where tickets are sold, shown as the same source pill the event details use: DOT Tix, Cene. */
  source?: EventSource
  currency?: string
  /** How many to show before "Show more". */
  limit?: number
}) {
  const [expanded, setExpanded] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const foldedId = useId()

  // Size every stub to the widest price, once the font is in, so none is ever cut off.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const fit = () => {
      const widest = Math.max(0, ...[...section.querySelectorAll<HTMLElement>("[data-part=price]")].map((el) => el.offsetWidth))
      section.style.setProperty("--stub", `${Math.max(STUB_MIN, Math.ceil(widest) + 32)}px`)
    }
    fit()
    void document.fonts?.ready.then(fit)
  }, [tickets, currency])

  if (tickets.length === 0) return null

  const shown = tickets.slice(0, limit)
  const folded = tickets.slice(limit)
  const cheapest = tickets
    .filter((ticket) => ticket.status !== "sold-out" && ticket.price != null)
    .reduce<number | null>((lowest, ticket) => (lowest == null || ticket.price! < lowest ? ticket.price! : lowest), null)

  return (
    <section ref={sectionRef} data-slot="event-ticket-types" aria-label="Ticket types" className="w-full max-w-chat-result rounded-lg bg-muted p-3 [--stub:112px]">
      <header className="flex items-center justify-between gap-3 px-1 pb-2.5">
        <h3 className="text-body-lg-bold">Tickets</h3>
        {source && <EventSources sources={[source]} />}
      </header>

      <ul className="grid gap-2.5">
        {shown.map((ticket) => (
          <Ticket key={ticket.name} ticket={ticket} currency={currency} />
        ))}
      </ul>

      {folded.length > 0 && (
        <>
          {/* The rest slide open: a grid row from 0fr to 1fr is the one way to animate to an auto height. */}
          <div
            id={foldedId}
            inert={!expanded}
            className={cn(
              "grid transition-[grid-template-rows] duration-[240ms] ease-out motion-reduce:transition-none",
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div className="-mx-1 overflow-hidden px-1">
              <ul className="grid gap-2.5 pt-2.5 pb-1">
                {folded.map((ticket) => (
                  <Ticket key={ticket.name} ticket={ticket} currency={currency} />
                ))}
              </ul>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={expanded}
            aria-controls={foldedId}
            onClick={() => setExpanded((open) => !open)}
            className="mt-1 w-full justify-center gap-1.5 text-muted-foreground"
          >
            {expanded ? "Show fewer" : `Show ${folded.length} more`}
            <CaretDown aria-hidden="true" className={cn("transition-[rotate] duration-150 ease-out motion-reduce:transition-none", expanded && "rotate-180")} />
          </Button>
        </>
      )}

      <a href={href} className={cn(buttonVariants({ size: "lg" }), "mt-3 w-full")}>
        {cheapest != null ? `Get tickets · from ${formatPrice(cheapest, currency)}` : "See tickets"}
      </a>
    </section>
  )
}
