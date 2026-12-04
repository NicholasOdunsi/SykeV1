import { EventLineup } from "@/components/events/event-lineup"
import type { EventLineupResultData } from "@/lib/schemas"

/** Shows the announced artists together, using the event name to anchor the reply. */
export function EventLineupResult({ result }: { result: EventLineupResultData }) {
  return (
    <section data-slot="event-lineup-result" aria-label={`Announced lineup for ${result.eventTitle}`} className="@container w-full max-w-chat-result rounded-lg bg-muted p-3 text-foreground">
      <h3 className="text-body-lg-bold">Announced lineup</h3>
      <p className="mt-0.5 mb-3.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">{result.eventTitle}</p>
      {result.artists.length > 0
        ? <EventLineup lineup={result.artists} showTitle={false} layout="reply" />
        : <p className="text-body text-muted-foreground">The lineup hasn’t been announced yet.</p>}
    </section>
  )
}
