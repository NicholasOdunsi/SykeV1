import Image from "next/image"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type RideOption = {
  id: string
  name: string
  actionLabel: string
  href: string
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
      className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg sm:size-11"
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

/** Ways to get to an event: open directions, or order a ride. */
export function EventRideOptions({ options }: { options: readonly RideOption[] }) {
  if (options.length === 0) return null

  return (
    <ul data-slot="event-ride-options" aria-label="Ways to get there" className="w-full max-w-chat-result space-y-3 rounded-lg bg-muted p-3">
      {options.map((option) => (
        <li key={option.id} className="flex items-center gap-3">
          <RideLogo option={option} />
          <span className="min-w-0 flex-1 truncate text-body-lg-bold sm:text-title-body">{option.name}</span>
          <a
            href={option.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${option.actionLabel} with ${option.name}`}
            className={cn(buttonVariants({ size: "lg" }), "w-32 sm:w-40")}
          >
            {option.actionLabel}
          </a>
        </li>
      ))}
    </ul>
  )
}
