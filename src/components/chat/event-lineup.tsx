import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export type LineupArtist = { name: string; portraitSrc?: string }

/** The announced lineup: a grid of artist portraits with their names. */
export function EventLineup({ lineup, title = "Announced lineup" }: { lineup: readonly LineupArtist[]; title?: string }) {
  if (lineup.length === 0) return null

  return (
    <section data-slot="event-lineup" aria-label={title} className="@container w-full">
      <h4 className="mb-2 text-body-bold @[360px]:text-body-lg-bold">{title}</h4>
      <ul className="grid grid-cols-3 gap-x-1.5 gap-y-3 @[380px]:grid-cols-6">
        {lineup.map(({ name, portraitSrc }) => (
          <li key={name} className="flex min-w-0 flex-col items-center gap-1 text-center text-xs font-medium @[360px]:text-title-group">
            <Avatar className="size-10 @[300px]:size-12" aria-hidden="true">
              {portraitSrc && <AvatarImage src={portraitSrc} alt="" />}
              <AvatarFallback>{name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span title={name} className="w-full truncate">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
