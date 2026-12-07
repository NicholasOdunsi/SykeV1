import { EventSubmissionSchema, type EventSubmission } from "@/lib/schemas"

/**
 * Where a submission leaves the browser. There is no backend yet, so this only checks the shape and
 * resolves; wire the real request here and the screen won't change. Throws if the shape is wrong.
 */
export async function submitEvent(submission: EventSubmission): Promise<void> {
  EventSubmissionSchema.parse(submission)
}
