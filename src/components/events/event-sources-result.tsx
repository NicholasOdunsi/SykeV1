import { EventSourceLinks } from "@/components/events/event-source-links"
import type { EventSourcesResultData } from "@/lib/schemas"

/** Answers a source request with direct links and a short description of what each covers. */
export function EventSourcesResult({ result }: { result: EventSourcesResultData }) {
  return (
    <section data-slot="event-sources-result" aria-label={`Sources for ${result.eventTitle}`} className="@container w-full max-w-chat-result rounded-lg bg-muted p-3 text-foreground">
      <h3 className="text-body-lg-bold [overflow-wrap:anywhere]">Sources for {result.eventTitle}</h3>
      {result.summary && result.sources.length > 0 && <p className="mt-0.5 mb-3.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">{result.summary}</p>}
      {result.sources.length > 0
        ? <EventSourceLinks sources={result.sources} layout="rows" />
        : <p className="mt-2 text-body text-muted-foreground">No sources are available for this event.</p>}
    </section>
  )
}
