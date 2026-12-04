import type { ArtistResult } from "@/lib/schemas"

const oriade = "Davido: ORIADÉ The Residency"

export const davidoExample = {
  name: "Davido",
  portraitSrc: "/artists/davido.jpg",
  spotifyHref: "https://open.spotify.com/artist/0Y3agQaa6g2r0YmHPOO9rh",
  concerts: [
    {
      date: "2026-12-17",
      title: oriade,
      location: "Lagos, Nigeria",
      venue: "National Theatre",
      priceRange: "₦80,000–₦2,000,000",
      ticketHref: "https://www.dmwhq.com/event-details/oriade-night-one",
    },
    {
      date: "2026-12-18",
      title: oriade,
      location: "Lagos, Nigeria",
      venue: "National Theatre",
      priceRange: "₦80,000–₦2,000,000",
      ticketHref: "https://www.dmwhq.com/event-details/oriade-night-two",
    },
    {
      date: "2026-12-19",
      title: oriade,
      location: "Lagos, Nigeria",
      venue: "National Theatre",
      priceRange: "₦250,000–₦2,000,000",
      ticketHref: "https://www.dmwhq.com/event-details/oriade-finale",
    },
  ],
} satisfies ArtistResult
