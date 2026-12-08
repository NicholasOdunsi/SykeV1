"use client"

import { Fragment, useEffect, useLayoutEffect, useRef } from "react"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cssEase } from "@/lib/motion"
import { GRID, glyphForStatus, glyphs, morphLevels, shimmer } from "@/lib/thinking-glyphs"

// Canvas units: the icon is drawn on a 9-dot grid in a 28-unit square.
const SIZE = 28
const PITCH = SIZE / GRID
const LIT_RADIUS = 1.15
const UNLIT_RADIUS = 0.4

/**
 * Reply progress: a 9×9 dot icon for what Syke is doing (picked from the status's words) beside the status line.
 * Motion (animate skill): lit dots shimmer in a slow diagonal wave; a new status dissolves the icon dot by dot into
 * its new picture (each dot 320ms on the strong ease-out, scattered over 260ms) while the old line fades in 120ms
 * and the new words rise in one after another (220ms each, 40ms apart). Reduced motion: still icon, instant text.
 */
export function SykeThinking({ status }: { status: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wordsRef = useRef<HTMLSpanElement>(null)
  const previousRef = useRef<HTMLSpanElement>(null)
  const lastStatus = useRef(status)
  const reducedMotion = usePrefersReducedMotion()
  const glyph = glyphForStatus(status)
  // What the dots are moving from and to, and when the move began (seconds on the animation clock).
  const morph = useRef({ from: glyphs[glyph], to: glyphs[glyph], since: -Infinity })
  const clock = useRef(0)
  const drawRef = useRef<(seconds: number) => void>(() => {})

  // The new words rise in one by one while the old line fades out in place.
  useLayoutEffect(() => {
    const last = lastStatus.current
    lastStatus.current = status
    const words = wordsRef.current
    const previous = previousRef.current
    if (reducedMotion || last === status || !words || !previous || !previous.animate) return

    previous.textContent = last
    const ease = cssEase()
    const animations = [previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: ease, fill: "both" })]
    Array.from(words.children).forEach((word, index) => {
      animations.push(
        word.animate(
          [{ opacity: 0, transform: "translateY(0.4em)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 220, delay: 60 + index * 40, easing: ease, fill: "both" },
        ),
      )
    })
    return () => {
      animations.forEach((animation) => animation.cancel())
      previous.textContent = ""
    }
  }, [status, reducedMotion])

  // A new picture starts from wherever the dots are now, so a quick second change never jumps.
  useLayoutEffect(() => {
    const current = morph.current
    if (current.to === glyphs[glyph]) return
    const from = morphLevels(current.from, current.to, clock.current - current.since)
    morph.current = { from, to: glyphs[glyph], since: reducedMotion ? -Infinity : clock.current }
    // With reduced motion there's no loop, so draw the new picture now.
    if (reducedMotion) drawRef.current(clock.current)
  }, [glyph, reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof CanvasRenderingContext2D === "undefined") return
    const context = canvas.getContext("2d")
    if (!context) return

    const resolution = Math.round(SIZE * Math.max(2, Math.min(devicePixelRatio, 3)))
    canvas.width = resolution
    canvas.height = resolution
    context.scale(resolution / SIZE, resolution / SIZE)

    function draw(seconds: number) {
      if (!context) return
      const { from, to, since } = morph.current
      const levels = morphLevels(from, to, seconds - since)
      context.clearRect(0, 0, SIZE, SIZE)
      // Read the colour from the element: a canvas resolves "currentColor" to black, which vanishes in dark mode.
      context.fillStyle = getComputedStyle(context.canvas).color
      levels.forEach((level, index) => {
        const lit = reducedMotion ? 1 : shimmer(index, seconds)
        context.globalAlpha = 0.18 + (lit - 0.18) * level
        context.beginPath()
        context.arc(
          (index % GRID) * PITCH + PITCH / 2,
          Math.floor(index / GRID) * PITCH + PITCH / 2,
          UNLIT_RADIUS + (LIT_RADIUS - UNLIT_RADIUS) * level,
          0,
          2 * Math.PI,
        )
        context.fill()
      })
    }

    drawRef.current = draw
    draw(clock.current)
    if (reducedMotion) return

    let started: number | undefined
    let drawn = -Infinity
    let frame = 0

    function tick(now: number) {
      started ??= now - clock.current * 1000
      clock.current = (now - started) / 1000
      if (now - drawn >= 32) {
        draw(clock.current)
        drawn = now
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      started = undefined
      if (entry?.isIntersecting) frame = requestAnimationFrame(tick)
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [reducedMotion])

  return (
    <div data-slot="syke-thinking" role="status" aria-atomic="true" className="flex min-h-10 items-center gap-2.5 text-body-lg text-muted-foreground">
      <canvas ref={canvasRef} width={SIZE} height={SIZE} className="size-7 shrink-0 text-foreground" aria-hidden="true" />
      <span className="sr-only">{status}</span>
      <span aria-hidden="true" className="grid min-w-0 items-center [overflow-wrap:anywhere]">
        <span ref={previousRef} className="col-start-1 row-start-1 opacity-0" />
        <span ref={wordsRef} key={status} className="col-start-1 row-start-1">
          {status.split(" ").map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span className="inline-block max-w-full">{word}</span>
            </Fragment>
          ))}
        </span>
      </span>
    </div>
  )
}
