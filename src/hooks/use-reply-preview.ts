"use client"

import { useEffect, useRef, useState } from "react"

/** Runs local reply previews. Only the gallery opts into the sample search and ticket stages. */
export function useReplyPreview() {
  const [status, setStatus] = useState<string | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  function stop() {
    timers.current.forEach(clearTimeout)
    timers.current.length = 0
    setStatus(null)
  }

  function start(onComplete: () => void, demoSearch = false) {
    stop()
    setStatus("Syke is thinking")

    if (demoSearch) {
      timers.current.push(
        setTimeout(() => setStatus("Searching the web for Lagos events"), 1850),
        setTimeout(() => setStatus("Checking dates and ticket links"), 4250),
      )
    }

    timers.current.push(setTimeout(() => {
      timers.current.length = 0
      setStatus(null)
      onComplete()
    }, demoSearch ? 6400 : 2400))
  }

  return { status, start, stop }
}
