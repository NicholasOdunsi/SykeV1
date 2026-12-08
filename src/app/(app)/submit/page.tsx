import type { Metadata } from "next"
import { SubmitEvent } from "@/components/submit/submit-event"

export const metadata: Metadata = {
  title: "Submit an event · Syke",
  description: "Send Syke an event as posters, text, a CSV, a link or JSON, so it can be indexed.",
}

export default function SubmitPage() {
  return <SubmitEvent />
}
