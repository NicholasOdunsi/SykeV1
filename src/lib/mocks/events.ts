import type { CalendarEvent, EventDateGroup, EventDirectionsData, EventLineupResultData, EventMapPin, EventResult, EventSourcesResultData, RideOption } from "@/lib/schemas"

export const sykeReplyExample = "Here is the event i think you will enjoy the most"

const portraitDirectory = "/events/dance-eko-2026"
const danceEkoIcon = `${portraitDirectory}/site-icon.png`
const danceEkoFaqs = { label: "Festival FAQs", href: "https://danceeko.com/faq", iconSrc: danceEkoIcon, description: "Entry rules and festival information" }
const danceEkoLineup = { label: "Official lineup", href: "https://danceeko.com/#lineup", iconSrc: danceEkoIcon, description: "Announced artists" }

export const eventExample = {
  title: "Dance Èkó 2026",
  posterSrc: "/dance-eko-2026.webp",
  date: "2026-12-19",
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
      danceEkoFaqs,
      danceEkoLineup,
    ],
  },
} satisfies EventResult

export const eventLineupExample = {
  eventTitle: eventExample.title,
  artists: eventExample.details.lineup,
} satisfies EventLineupResultData

export const eventSourcesExample = {
  eventTitle: eventExample.title,
  summary: "Go directly to the festival’s lineup and FAQs.",
  sources: [danceEkoLineup, danceEkoFaqs],
} satisfies EventSourcesResultData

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

// Approximate venue coordinates in Lagos; swap for geocoded values when the API supplies them.
export const eventMapPins = [
  {
    title: eventExample.title,
    posterSrc: eventExample.posterSrc,
    venue: eventExample.venue,
    date: "2026-12-19",
    priceLabel: `From ${eventExample.price}`,
    ticketHref: eventExample.ticketHref,
    lat: 6.4318,
    lng: 3.4655,
  },
  {
    title: "House Arrest",
    posterSrc: "/house-arrest.webp",
    venue: "12 Oba Delemo Street, Lagos",
    date: "2026-12-19",
    priceLabel: "Free",
    ticketHref: "https://www.jetronticket.com/housearrestbytwd",
    lat: 6.5958,
    lng: 3.3516,
  },
  {
    title: "TIDA & Friends Day 2",
    posterSrc: "/tida-and-friends.webp",
    venue: "16 Adebanjo Street, Lagos",
    date: "2026-12-20",
    priceLabel: "₦36,850",
    ticketHref: "https://www.jetronticket.com/tida-and-friends-2",
    lat: 6.5011,
    lng: 3.3578,
  },
  {
    title: "Èkó Groove",
    posterSrc: "/eko-groove.webp",
    venue: "J. Randle Centre for Yorùbá Culture & History, Lagos",
    date: "2026-12-20",
    priceLabel: "From ₦16,150",
    ticketHref: "https://www.jetronticket.com/ekogroovedec",
    lat: 6.4439,
    lng: 3.4056,
  },
] satisfies readonly EventMapPin[]

const orangeIsland = { lat: 6.4318, lng: 3.4655 }
const ikeja = { lat: 6.6018, lng: 3.3515 }

// Route from Ikeja to Orange Island, fetched once from the Mapbox Directions API (driving).
// In the product, request it live and fill `minutes` and `arriveAround` from the response.
export const eventDirections = {
  event: { title: eventExample.title, posterSrc: eventExample.posterSrc },
  origin: ikeja,
  destination: { ...orangeIsland, name: "Orange Island" },
  minutes: 55,
  arriveAround: "1:05 pm",
  route: [
    [3.35182, 6.60196],
    [3.35517, 6.59569],
    [3.35939, 6.59157],
    [3.36728, 6.59787],
    [3.36477, 6.60047],
    [3.37491, 6.59933],
    [3.37702, 6.60067],
    [3.39707, 6.57568],
    [3.39533, 6.56038],
    [3.39731, 6.5474],
    [3.40489, 6.52106],
    [3.40534, 6.51377],
    [3.39964, 6.49508],
    [3.39166, 6.48038],
    [3.39021, 6.47344],
    [3.39122, 6.46772],
    [3.39399, 6.46313],
    [3.39903, 6.45927],
    [3.40612, 6.45778],
    [3.40831, 6.45513],
    [3.40614, 6.44406],
    [3.40317, 6.44164],
    [3.40026, 6.44327],
    [3.40045, 6.4424],
    [3.40781, 6.43702],
    [3.4104, 6.43809],
    [3.41719, 6.43626],
    [3.43439, 6.44052],
    [3.44362, 6.43529],
    [3.45312, 6.43772],
    [3.46144, 6.43018],
    [3.46886, 6.43117],
    [3.46884, 6.43209],
    [3.46553, 6.43183],
  ],
} satisfies EventDirectionsData

export const eventRideOptions = [
  {
    id: "bolt",
    name: "Bolt",
    description: "Request a ride in the Bolt app",
    href: "https://bolt.eu/en-ng/",
    logo: { src: "/providers/bolt.png", background: "#34d186", white: true },
  },
  {
    id: "indrive",
    name: "inDrive",
    description: "Name your price in the inDrive app",
    href: "https://indrive.com/en/home",
    logo: { src: "/providers/indrive.svg" },
  },
  {
    id: "google-maps",
    kind: "directions",
    name: "Drive yourself",
    description: `Turn-by-turn in Google Maps · ${eventDirections.minutes} min`,
    href: `https://www.google.com/maps/dir/?api=1&origin=${ikeja.lat},${ikeja.lng}&destination=${orangeIsland.lat},${orangeIsland.lng}&travelmode=driving`,
    logo: { src: "/providers/google.svg", background: "#ffffff" },
  },
] satisfies readonly RideOption[]

const dettyPosters = "/events/detty-december"

type Listing = {
  title: string
  /** Days in December 2026. Multi-day events get one calendar entry per day. */
  days: readonly number[]
  venue: string
  priceLabel?: string
  ticketHref?: string
  posterSrc?: string
  /** Width ÷ height of the artwork. The Detty December Fest banners are 3:1. */
  posterAspect?: number
}

// Lagos, December 2026, from Nairametrics' state calendar (28 Nov), dettyandco.com, notjustok.com
// and dettydecfest.com. Organisers have mostly not published prices or ticket links yet, so those
// read "Price TBA" and link to the listing page; the Detty December Fest nights use the official
// DOT Tix links. The two ₦ prices are Pulse Nigeria figures quoted by dettyandco.com, not organiser
// prices. Posters: your four, plus the official artwork from each Detty December Fest ticket page;
// events without one have no `posterSrc` and show a plain coloured tile.
const listingSource = "https://dettyandco.com/lagos-concerts-detty-december/"
const dettyTickets = "https://tix.dot360.co/event"
const dettyVillage = "Detty Village, Ilubirin, Lagos"

const decemberListings: readonly Listing[] = [
  { title: "The Experience 21", days: [4], venue: "Tafawa Balewa Square, Lagos" },
  { title: "Lagos Biennial", days: [4, 5, 6], venue: "Eko Atlantic, Lagos", priceLabel: "Free" },
  { title: "Aso-Oke Festival", days: [4, 5], venue: "J. Randle Centre, Lagos" },
  { title: "Simi Live in Concert", days: [5], venue: "Livespot Entertainment, Lagos" },
  { title: "Ayo Maff's The Highstar Concert", days: [5], venue: "Lekki Coliseum, Lagos" },
  { title: "African Fashion Week", days: [12, 13], venue: "J. Randle Centre, Lagos" },
  { title: "ÀLÓ: Once Upon a Song", days: [13], venue: "Shell Hall, MUSON Centre, Onikan" },
  { title: "Davido: ORIADÉ The Residency", days: [17, 18, 19], venue: "Wole Soyinka Centre, Iganmu" },
  {
    title: "Detty December Fest: Grand Opening ft. Wizkid",
    days: [18],
    venue: dettyVillage,
    priceLabel: "From ₦50,000",
    posterSrc: `${dettyPosters}/grand-opening.webp`,
    posterAspect: 3,
    ticketHref: `${dettyTickets}/detty-december-festival-grand-opening-event`,
  },
  { title: "YBNL: The Reunion", days: [18], venue: "Oasis Ground, Victoria Island" },
  { title: "Juma Jux at Detty December Fest", days: [18], venue: dettyVillage },
  { title: "ICONIQ Fest ft. BNXN", days: [19], venue: "Lekki Coliseum, Lagos" },
  { title: "The Pop-up Market", days: [19], venue: "Lagos Marriott Hotel, Ikeja" },
  {
    title: eventExample.title,
    days: [20],
    venue: eventExample.venue,
    priceLabel: `From ${eventExample.price}`,
    ticketHref: eventExample.ticketHref,
    posterSrc: eventExample.posterSrc,
  },
  { title: "ICONIQ Fest ft. FOLA", days: [20], venue: "Lekki Coliseum, Lagos" },
  { title: "Asake: M$NEY in Lagos", days: [20], venue: "Oasis Ground, Victoria Island", priceLabel: "From ₦100,000" },
  { title: "Flytime House of R&B ft. Brandy", days: [20], venue: "Eko Convention Centre, Victoria Island" },
  { title: "Waje: The Unexpected Christmas", days: [20], venue: "National Theatre, Iganmu" },
  { title: "Badagry to the World Concert", days: [20], venue: "Badagry, Lagos" },
  { title: "Coca-Cola Rhythm Unplugged", days: [21], venue: "Eko Convention Centre, Victoria Island" },
  { title: "Elite Fest 2026", days: [21], venue: "Balmoral Convention Centre, Federal Palace Hotel" },
  { title: "ICONIQ Fest ft. Oxlade", days: [21], venue: "Lekki Coliseum, Lagos" },
  {
    title: "Detty December Fest ft. Lauryn Hill",
    days: [21],
    venue: dettyVillage,
    posterSrc: `${dettyPosters}/lauryn-hill.webp`,
    posterAspect: 3,
    ticketHref: `${dettyTickets}/lauryn-hill-ft-wyclef-jean-yg-marley-zion-marley`,
  },
  { title: "Flytime Fest", days: [22, 23, 24], venue: "Eko Convention Centre, Victoria Island" },
  { title: "ICONIQ Fest ft. Ruger", days: [22], venue: "Lekki Coliseum, Lagos" },
  { title: "ICONIQ Fest ft. Mr P", days: [23], venue: "Lekki Coliseum, Lagos" },
  { title: "AfroJazz Fest: To the Roots", days: [23], venue: "Amore Gardens, Lekki" },
  {
    title: "DJ Tunez & Friends: Christmas Eve Special",
    days: [24],
    venue: dettyVillage,
    posterSrc: `${dettyPosters}/christmas-eve.webp`,
    posterAspect: 3,
    ticketHref: `${dettyTickets}/detty-december-festival-christmas-eve-special`,
  },
  { title: "Tungba Christmas", days: [25], venue: dettyVillage, ticketHref: "https://tix.dot360.co/org/livespot/detty-december" },
  { title: "Adekunle Gold: The Greatest Showman", days: [26], venue: "Wole Soyinka Centre, Iganmu" },
  { title: "Victony: The Bonfire Experience", days: [26], venue: "Venue to be confirmed, Lagos" },
  {
    title: "Detty December Fest ft. Summer Walker & Fridayy",
    days: [27],
    venue: dettyVillage,
    posterSrc: `${dettyPosters}/summer-walker.png`,
    posterAspect: 3,
    ticketHref: `${dettyTickets}/detty-december-fest-ft-summer-walker`,
  },
  {
    title: "Detty December Fest ft. Young Thug",
    days: [28],
    venue: dettyVillage,
    posterSrc: `${dettyPosters}/young-thug.webp`,
    posterAspect: 3,
    ticketHref: `${dettyTickets}/young-thug`,
  },
  { title: "Laolu Gbenjo: Gratitude Concert 2026", days: [28], venue: "The Podium, Lekki" },
  { title: "Snazzyrogue: L!ve Forever 26", days: [28], venue: "Landmark Centre, Victoria Island" },
  { title: "Seyi Vibez: Swaguu Live in Concert", days: [29], venue: "Venue to be confirmed, Lagos" },
  { title: "Diaspora Fest 3.0", days: [30], venue: "Venue to be confirmed, Lagos" },
  { title: "Greater Lagos Countdown", days: [31], venue: "Tafawa Balewa Square, Lagos", priceLabel: "Free" },
  { title: "Ajido Moohengoh Campfire Festival", days: [31], venue: "Badagry, Lagos" },
]

const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}`

export const eventCalendarEvents: readonly CalendarEvent[] = [
  // Your four existing events, kept as they were.
  ...eventGroups.flatMap(({ date, events }) =>
    events.map((event) => ({
      date,
      title: event.title,
      posterSrc: event.posterSrc,
      venue: event.venue,
      priceLabel: event.priceLabel,
      ticketHref: event.ticketHref,
    })),
  ),
  ...decemberListings.flatMap((listing) =>
    listing.days.map((n) => ({
      date: day(n),
      title: listing.title,
      posterSrc: listing.posterSrc,
      posterAspect: listing.posterAspect,
      venue: listing.venue,
      priceLabel: listing.priceLabel ?? "Price TBA",
      ticketHref: listing.ticketHref ?? listingSource,
      ticketHrefIsListing: !listing.ticketHref,
    })),
  ),
]
