import type { ChatEngine } from "@/lib/chat/engine"
import { findPlanReply } from "@/lib/chat/plan-search"
import { pickScenario } from "@/lib/chat/scenarios"

function abortError() {
  return new DOMException("The reply was stopped.", "AbortError")
}

/** Waits `ms`, or rejects the moment `signal` aborts. */
function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(abortError())
    const onAbort = () => {
      clearTimeout(timer)
      reject(abortError())
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort)
      resolve()
    }, ms)
    signal.addEventListener("abort", onAbort, { once: true })
  })
}

/**
 * Answers from the scripted scenarios: it picks one by the words used, walks through its status lines
 * as if it were working, then hands back the parts. `thinkingMs` is how long the whole wait lasts, shared
 * between the status lines (about 7 seconds by default, long enough to see the thinking icon change); tests pass 0.
 */
export function createMockEngine({ thinkingMs = 7000 }: { thinkingMs?: number } = {}): ChatEngine {
  return {
    async respond(message, { signal, onStatus }, context) {
      const { id, statuses, parts } = pickScenario(message)
      if (context?.type === "plans" && id !== "weekend-plan") {
        onStatus("Looking through plans…")
        await wait(Math.min(thinkingMs, 350), signal)
        return findPlanReply(message, context.saved)
      }
      for (const status of statuses) {
        onStatus(status)
        await wait(thinkingMs / statuses.length, signal)
      }
      return parts
    },
  }
}

export const mockEngine = createMockEngine()
