import type { EventDateGroup } from "@/components/chat/multiple-event-results"
import type { EventResult } from "@/components/chat/single-event-result"

export const sykeReplyExample = "Here is the event i think you will enjoy the most"

const portraitDirectory = "/events/dance-eko-2026"

export const eventExample = {
  title: "Dance Èkó 2026",
  posterSrc: "/dance-eko-2026.webp",
  month: "Dec",
  day: "19–20",
  venue: "Orange Island, Lagos",
  time: "6:00 pm WAT",
  price: "₦20,000",
  ticketHref: "https://danceeko.com/tickets",
  details: {
    summary: "A two-day festival for house and amapiano, produced by KVLT WRLD.",
    schedule: [
      { date: "2026-12-19", label: "Saturday", description: "Afrohouse and Afrotech" },
      { date: "2026-12-20", label: "Sunday", description: "Amapiano and Afropiano" },
    ],
    lineup: [
      { name: "Heavy-K", portraitSrc: `${portraitDirectory}/heavy-k.jpg` },
      { name: "Phaphane", portraitSrc: `${portraitDirectory}/phaphane.jpg` },
      { name: "Jnr SA", portraitSrc: `${portraitDirectory}/jnr-sa.jpg` },
      { name: "Aniko", portraitSrc: `${portraitDirectory}/aniko.jpg` },
      { name: "Blak Dave", portraitSrc: `${portraitDirectory}/blak-dave.jpg` },
      { name: "Sounds of Ace", portraitSrc: `${portraitDirectory}/soundsofaces.jpg` },
    ],
    entry: { badge: "18+", description: "Valid government ID required" },
    sources: [
      { label: "Festival FAQs", href: "https://danceeko.com/faq", iconSrc: `${portraitDirectory}/site-icon.png` },
      { label: "Official lineup", href: "https://danceeko.com/#lineup" },
    ],
  },
} satisfies EventResult

export const eventGroups = [
  {
    date: "2026-12-19",
    events: [
      {
        title: eventExample.title,
        posterSrc: eventExample.posterSrc,
        venue: eventExample.venue,
        ticketHref: eventExample.ticketHref,
        priceLabel: `From ${eventExample.price}`,
      },
      {
        title: "House Arrest",
        posterSrc: "/house-arrest.webp",
        venue: "12 Oba Delemo Street, Lagos",
        priceLabel: "Free",
        ticketHref: "https://www.jetronticket.com/housearrestbytwd",
      },
    ],
  },
  {
    date: "2026-12-20",
    events: [
      {
        title: "TIDA & Friends Day 2",
        posterSrc: "/tida-and-friends.webp",
        venue: "16 Adebanjo Street, Lagos",
        priceLabel: "₦36,850",
        ticketHref: "https://www.jetronticket.com/tida-and-friends-2",
      },
      {
        title: "Èkó Groove",
        posterSrc: "/eko-groove.webp",
        venue: "J. Randle Centre for Yorùbá Culture & History, Lagos",
        priceLabel: "From ₦16,150",
        ticketHref: "https://www.jetronticket.com/ekogroovedec",
      },
    ],
  },
] satisfies readonly EventDateGroup[]
