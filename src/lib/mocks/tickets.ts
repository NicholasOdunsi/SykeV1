import type { EventSource } from "@/components/chat/event-sources"
import type { TicketType } from "@/components/chat/event-ticket-types"

// Real ticket lineups for December 2026 Lagos events, as reported when this was written. Organisers
// publish names and prices only, so there are no perks. Prices are in naira and may change.

/** Wizkid, Detty December Fest opening night, 18 Dec. Prices from the DOT Tix listing; Pulse and others
 *  report ₦150,000 and ₦300,000 for the middle two. The table has no published price. */
export const ticketTypesExample = {
  source: { label: "DOT Tix", href: "https://tix.dot360.co/org/livespot/detty-december" },
  href: "https://tix.dot360.co/event/detty-december-festival-grand-opening-event",
  tickets: [
    { name: "General Access", price: 50_000 },
    { name: "Golden Circle", price: 175_000 },
    { name: "VIP Standing", price: 350_000 },
    { name: "Table", priceLabel: "On request" },
  ],
} satisfies { source: EventSource; href: string; tickets: readonly TicketType[] }

/** Asake, M$NEY in Lagos, 20 Dec, Oasis Ground. Six tiers as reported by notjustok.com. There is no
 *  official ticket page yet, so the link is that report; availability is unknown. */
export const ticketTypesLong = {
  href: "https://notjustok.com/news/price-of-tickets-for-asakes-concert-in-december-2026/",
  tickets: [
    { name: "General Access", price: 100_000 },
    { name: "Bleachers", price: 200_000 },
    { name: "VIP (Bleachers)", price: 250_000 },
    { name: "VVIP (Bleachers)", price: 300_000 },
    { name: "Gold Table", price: 10_000_000 },
    { name: "Platinum Table", price: 20_000_000 },
  ],
} satisfies { href: string; tickets: readonly TicketType[] }

/** Summer Walker, Detty December Fest, 27 Dec. The ₦30,000 early bird (first 500 buyers) is sold out; the
 *  other tiers' prices aren't published. */
export const ticketTypesPending = {
  source: { label: "DOT Tix", href: "https://tix.dot360.co/org/livespot/detty-december" },
  href: "https://tix.dot360.co/event/detty-december-fest-ft-summer-walker",
  tickets: [
    { name: "Early Bird General Access", perks: ["First 500 buyers"], price: 30_000, status: "sold-out" },
    { name: "General Access", priceLabel: "Price TBA" },
    { name: "VIP Standing", priceLabel: "Price TBA" },
  ],
} satisfies { source: EventSource; href: string; tickets: readonly TicketType[] }

/** Èkó Groove (Spinall), 20 Dec, J. Randle Centre, sold on Jetron Ticket. The page only lists "Get Tickets"
 *  and loads its ticket types afterwards, so the one thing known is the published starting price of
 *  ₦16,150; the ticket name is a guess. Also the single-ticket case. */
export const ticketTypesSingle = {
  source: { label: "Jetron Ticket", href: "https://www.jetronticket.com/ekogroovedec", iconSrc: "/sources/jetronticket.png" },
  href: "https://www.jetronticket.com/ekogroovedec",
  tickets: [{ name: "General Admission", price: 16_150 }],
} satisfies { source: EventSource; href: string; tickets: readonly TicketType[] }
