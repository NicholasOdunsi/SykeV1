"use client"

import * as React from "react"

/**
 * Typewriter timings, in milliseconds. These are feel values, not from a table: type at about 22
 * characters a second, erase about twice as fast, hold a finished line long enough to read it, and
 * pause briefly between lines. Feel-check them on a phone.
 */
export const TYPE_MS = 45
export const ERASE_MS = 22
export const HOLD_MS = 1800
export const GAP_MS = 350

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** True when the user asked the system for less motion. Always false on the server. */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  )
}

type Phase = "type" | "hold" | "erase"
type State = { i: number; n: number; phase: Phase }

/**
 * Cycles through `phrases` as a typewriter: type a line, hold it, erase it, type the next.
 *
 * - Starts on the first line, already fully written, so the server render and the first paint show
 *   a real placeholder and nothing flashes empty.
 * - While `enabled` is false it stops and shows the current line in full. When it is enabled again
 *   it holds that line, then carries on with the next one.
 * - With fewer than two phrases there is nothing to cycle, so it never animates.
 */
export function useTypewriterPlaceholder(phrases: readonly string[], enabled: boolean): string {
  const [state, setState] = React.useState<State>({ i: 0, n: phrases[0]?.length ?? 0, phase: "hold" })
  const [wasEnabled, setWasEnabled] = React.useState(enabled)
  const running = enabled && phrases.length > 1

  // When it is paused, park on the finished line, so it resumes from a whole line and not mid-word.
  if (wasEnabled !== enabled) {
    setWasEnabled(enabled)
    if (!enabled) setState((s) => ({ i: s.i, n: (phrases[s.i % phrases.length] ?? "").length, phase: "hold" }))
  }

  React.useEffect(() => {
    if (!running) return
    const i = state.i % phrases.length
    const phrase = phrases[i]
    let delay: number
    let next: State

    if (state.phase === "hold") {
      delay = HOLD_MS
      next = { i, n: state.n, phase: "erase" }
    } else if (state.phase === "erase") {
      if (state.n > 0) {
        delay = ERASE_MS
        next = { i, n: state.n - 1, phase: "erase" }
      } else {
        delay = GAP_MS
        next = { i: (i + 1) % phrases.length, n: 0, phase: "type" }
      }
    } else {
      delay = TYPE_MS
      const n = state.n + 1
      next = { i, n, phase: n >= phrase.length ? "hold" : "type" }
    }

    const timer = setTimeout(() => setState(next), delay)
    return () => clearTimeout(timer)
  }, [state, running, phrases])

  if (phrases.length === 0) return ""
  const phrase = phrases[state.i % phrases.length]
  return running ? phrase.slice(0, state.n) : phrase
}
