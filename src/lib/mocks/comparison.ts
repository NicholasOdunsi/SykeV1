import type { ComparisonEvent } from "@/lib/schemas"
import { eventExample } from "@/lib/mocks/events"
import { ticketTypesSingle } from "@/lib/mocks/tickets"

/**
 * Four events on Sunday 20 December 2026 in Lagos, the real clash. Dance Èkó's figures are from our other
 * mock data (its 6 pm start too); Èkó Groove's hours and dress code are from its Jetron page and its
 * price from our mock; Asake's price is as reported by notjustok.com, with no start time published;
 * Waje's show (National Theatre) has no price or time published yet, which exercises "Not published".
 */
export const eventComparisonExample = {
  context: "Sun 20 Dec",
  initialEventIds: ["dance-eko", "eko-groove"],
  events: [
    {
      id: "dance-eko",
      title: "Dance Èkó 2026",
      shortTitle: "Dance Èkó",
      posterSrc: "/dance-eko-2026.webp",
      date: "Sun 20 Dec",
      time: "From 6 pm",
      venue: "Orange Island",
      area: "Lekki",
      price: 20_000,
      ticketSource: {
        label: "Dance Èkó",
        href: eventExample.ticketHref,
        iconSrc: "/events/dance-eko-2026/site-icon.png",
      },
      sound: "House · Amapiano",
      lineup: "Heavy-K, Phaphane, Jnr SA +3",
      note: "18+ · ID required",
    },
    {
      id: "asake",
      title: "Asake · M$NEY in Lagos",
      shortTitle: "Asake",
      date: "Sun 20 Dec",
      venue: "Oasis Ground",
      area: "Victoria Island",
      price: 100_000,
      sound: "Afrobeats",
      lineup: "Asake",
      note: "Tables from ₦10M",
    },
    {
      id: "eko-groove",
      title: "Èkó Groove",
      posterSrc: "/eko-groove.webp",
      date: "Sun 20 Dec",
      time: "8 pm – 4 am",
      venue: "J. Randle Centre",
      area: "Onikan",
      price: 16_150,
      ticketSource: ticketTypesSingle.source,
      sound: "Afrobeats · Afro-house",
      lineup: "SPINALL and guests",
      note: "Dress code: all black",
    },
    {
      id: "waje",
      title: "Waje · The Unexpected Christmas",
      shortTitle: "Waje",
      date: "Sun 20 Dec",
      venue: "National Theatre",
      area: "Iganmu",
      lineup: "Waje",
    },
  ],
} satisfies { context: string; initialEventIds: readonly [string, string]; events: readonly ComparisonEvent[] }
