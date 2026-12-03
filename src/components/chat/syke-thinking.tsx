"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cssEase } from "@/lib/motion"
import { getThinkingParticles } from "@/lib/thinking-particles"

/** Shows reply progress beside a monochrome particle dancer that keeps its rhythm as the status changes. */
export function SykeThinking({ status }: { status: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const currentRef = useRef<HTMLSpanElement>(null)
  const previousRef = useRef<HTMLSpanElement>(null)
  const lastStatus = useRef(status)
  const reducedMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    const last = lastStatus.current
    lastStatus.current = status
    const current = currentRef.current
    const previous = previousRef.current
    if (reducedMotion || last === status || !current?.animate || !previous) return

    previous.textContent = last
    const options = { duration: 160, easing: cssEase(), fill: "both" } as const
    const enter = current.animate([{ opacity: 0 }, { opacity: 1 }], options)
    const leave = previous.animate([{ opacity: 1 }, { opacity: 0 }], options)
    return () => {
      enter.cancel()
      leave.cancel()
      previous.textContent = ""
    }
  }, [status, reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof CanvasRenderingContext2D === "undefined") return
    const context = canvas.getContext("2d")
    if (!context) return

    const resolution = Math.round(36 * Math.max(2, Math.min(devicePixelRatio, 3)))
    canvas.width = resolution
    canvas.height = resolution
    context.scale(resolution / 48, resolution / 48)

    function draw(seconds: number) {
      if (!context) return
      const particles = getThinkingParticles(seconds, reducedMotion)
      context.clearRect(0, 0, 48, 48)
      // Read the colour from the element: a canvas resolves "currentColor" to black, which vanishes in dark mode.
      context.fillStyle = getComputedStyle(context.canvas).color

      // Draw into one small surface so each dot can move without updating the DOM.
      for (const faint of [false, true]) {
        context.globalAlpha = faint ? 0.64 : 0.93
        context.beginPath()
        for (const { x, y, radius, faint: isFaint } of particles) {
          if (isFaint !== faint) continue
          context.moveTo(x + radius, y)
          context.arc(x, y, radius, 0, 2 * Math.PI)
        }
        context.fill()
      }
    }

    draw(0)
    if (reducedMotion) return

    let started: number | undefined
    let drawn = -Infinity
    let frame = 0

    function tick(now: number) {
      started ??= now
      if (now - drawn >= 32) {
        draw((now - started) / 1000)
        drawn = now
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick)
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [reducedMotion])

  return (
    <div data-slot="syke-thinking" role="status" aria-atomic="true" className="flex min-h-10 items-center gap-2 text-body-lg text-muted-foreground">
      <canvas ref={canvasRef} width={36} height={36} className="size-9 shrink-0 text-foreground" aria-hidden="true" />
      <span className="sr-only">{status}</span>
      <span aria-hidden="true" className="grid min-w-0 items-center [overflow-wrap:anywhere]">
        <span ref={previousRef} className="col-start-1 row-start-1 opacity-0" />
        <span ref={currentRef} className="col-start-1 row-start-1">{status}</span>
      </span>
    </div>
  )
}
