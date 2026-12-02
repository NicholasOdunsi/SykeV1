import Image from "next/image"
import { ArrowUpRight, CaretRight } from "@phosphor-icons/react/ssr"
import { cn } from "@/lib/utils"

export type RideOption = {
  id: string
  name: string
  /** What happens when you tap it, in a line: "Request a ride in the Bolt app". */
  description: string
  href: string
  /** `ride` apps are listed together; `directions` (drive yourself) sits apart below them. Defaults to `ride`. */
  kind?: "ride" | "directions"
  logo: {
    src: string
    /** Tile colour behind the logo; the logo fills the whole tile when omitted. */
    background?: string
    /** Draw a dark logo in white, for tiles with a brand-colour background. */
    white?: boolean
  }
}

function RideLogo({ option }: { option: RideOption }) {
  const { src, background, white } = option.logo
  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg sm:size-9"
      style={{ background }}
    >
      <Image
        src={src}
        alt=""
        width={56}
        height={56}
        className={cn(background ? "w-3/4 object-contain" : "size-full object-cover", white && "brightness-0 invert")}
      />
    </span>
  )
}

/** One whole-row link: logo, name, what it does, and an arrow saying it opens elsewhere. */
function RideRow({ option }: { option: RideOption }) {
  return (
    <li>
      <a
        href={option.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${option.name}: ${option.description}`}
        className="flex items-center gap-3 rounded-lg p-2 outline-none transition-press hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:active:scale-100"
      >
        <RideLogo option={option} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body-lg-bold">{option.name}</span>
          <span className="block text-body text-muted-foreground">{option.description}</span>
        </span>
        {/* A chevron for apps you pick; a diagonal arrow where it leaves the chat for another site. */}
        {option.kind === "directions" ? (
          <ArrowUpRight weight="bold" className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <CaretRight weight="bold" className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </a>
    </li>
  )
}

/**
 * Ways to get to an event. Ride apps come first, listed together; driving yourself sits in its own row
 * below, since it's a different kind of action. Each row is one tap target, with no buttons to weigh
 * against each other. Fares and pickup times are left out on purpose: neither Bolt nor inDrive offers
 * them publicly.
 */
export function EventRideOptions({
  options,
  summary,
}: {
  options: readonly RideOption[]
  /** A line under the title, such as "55 min by car". */
  summary?: string
}) {
  if (options.length === 0) return null

  const rides = options.filter((option) => option.kind !== "directions")
  const directions = options.filter((option) => option.kind === "directions")

  return (
    <section data-slot="event-ride-options" aria-label="Ways to get there" className="w-full max-w-chat-result rounded-lg bg-muted p-2">
      <header className="flex items-baseline justify-between gap-3 px-2 pt-2 pb-1">
        <h3 className="text-body-lg-bold">Ways to get there</h3>
        {summary && <p className="text-xs text-muted-foreground">{summary}</p>}
      </header>
      {rides.length > 0 && (
        <ul className="divide-y divide-border">
          {rides.map((option) => (
            <RideRow key={option.id} option={option} />
          ))}
        </ul>
      )}
      {directions.length > 0 && (
        <ul className={cn("rounded-lg bg-background", rides.length > 0 && "mt-2")}>
          {directions.map((option) => (
            <RideRow key={option.id} option={option} />
          ))}
        </ul>
      )}
    </section>
  )
}
