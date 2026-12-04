import Image from "next/image"
import { colorFor, posterFallbackColors } from "@/components/events/poster-fallback"
import { Avatar } from "@/components/ui/avatar"

/** Tints the Glass artwork with a stable color picked from the contributor's email. */
export function PlanContributorAvatar({ contributor, label = contributor }: {
  contributor: string
  label?: string
}) {
  return (
    <Avatar
      size="sm"
      role="img"
      aria-label={label}
      title={label}
      className="isolate overflow-hidden"
      style={{ backgroundColor: contributor === "You" ? posterFallbackColors[4] : colorFor(contributor.toLowerCase()) }}
    >
      <Image
        src="/plans/avatars/glass-felix.svg"
        alt=""
        width={32}
        height={32}
        unoptimized
        className="size-full object-cover mix-blend-luminosity"
      />
    </Avatar>
  )
}
