import type { ChatPart, PlanSummary } from "@/lib/schemas"

/** What the conversation holds: what the person said, and what Syke answered with. */
export type ChatMessage =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; parts: readonly ChatPart[] }

export type RespondHooks = {
  /** Aborted when the person presses Stop. `respond` should reject with an AbortError. */
  signal: AbortSignal
  /** Called as the work moves on, with a short line saying what's happening: "Searching the web…". */
  onStatus: (status: string) => void
}

export type ChatContext = { type: "plans"; saved: readonly PlanSummary[] }

/**
 * Whatever answers the person. The mock engine implements it today; the AI one will implement it
 * later (its tool results are `ChatPart`s too), and the screen won't notice.
 */
export type ChatEngine = {
  respond: (text: string, hooks: RespondHooks, context?: ChatContext) => Promise<readonly ChatPart[]>
}

export function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError"
}
