import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { LineupArtist } from "@/lib/schemas"
import { cn } from "@/lib/utils"

/**
 * The announced lineup: a grid of artist portraits with their names. `showTitle={false}` drops the
 * heading when a parent already has one (the lineup disclosure); the section keeps its accessible name.
 */
export function EventLineup({ lineup, title = "Announced lineup", showTitle = true, layout = "responsive" }: {
  lineup: readonly LineupArtist[]
  title?: string
  showTitle?: boolean
  layout?: "responsive" | "reply"
}) {
  if (lineup.length === 0) return null
  const reply = layout === "reply"

  return (
    <section data-slot="event-lineup" aria-label={title} className="@container w-full">
      {showTitle && <h4 className="mb-2 text-body-bold @[360px]:text-body-lg-bold">{title}</h4>}
      <ul className={cn("grid grid-cols-3 gap-x-1.5", reply ? "gap-y-3.5" : "gap-y-4 @[380px]:grid-cols-6")}>
        {lineup.map(({ name, portraitSrc }) => (
          <li key={name} className={cn("flex min-w-0 flex-col items-center gap-1.5 text-center text-xs font-medium", !reply && "@[360px]:text-title-group")}>
            <Avatar className={cn("size-14", !reply && "size-12 @[300px]:size-14")} aria-hidden="true">
              {portraitSrc && <AvatarImage src={portraitSrc} alt="" />}
              <AvatarFallback>{name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="w-full [overflow-wrap:anywhere]">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
