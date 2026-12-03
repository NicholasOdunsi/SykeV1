/**
 * Small motion helpers. Curves come from the tokens in globals.css (--ease-out and friends), so
 * script-driven motion matches the CSS-driven kind; nothing here invents a curve.
 */

type EaseToken = "--ease-out" | "--ease-in-out" | "--ease-drawer"

const fallbacks: Record<EaseToken, string> = {
  "--ease-out": "cubic-bezier(0.23, 1, 0.32, 1)",
  "--ease-in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
  "--ease-drawer": "cubic-bezier(0.32, 0.72, 0, 1)",
}

/** The easing token as a `cubic-bezier(...)` string, which the Web Animations API accepts. */
export function cssEase(token: EaseToken = "--ease-out") {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim() || fallbacks[token]
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Turns `cubic-bezier(x1, y1, x2, y2)` into a function of progress, for motion the browser can't run itself. */
function bezier(css: string) {
  const [x1, y1, x2, y2] = css.match(/-?\d*\.?\d+/g)?.map(Number) ?? [0, 0, 1, 1]
  const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3
  return (t: number) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    let lo = 0
    let hi = 1
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (at(x1, x2, mid) < t) lo = mid
      else hi = mid
    }
    return at(y1, y2, (lo + hi) / 2)
  }
}

/** Exposes a CSS easing token to tools that accept an easing callback. */
export function cssEaseFunction(token: EaseToken = "--ease-out") {
  return bezier(cssEase(token))
}

/**
 * Scrolls the window to `top` on the same curve and clock as an animation running beside it, so the
 * two stay in step. Any wheel, touch or key press by the person hands scrolling straight back to them.
 * Returns a function that stops it.
 */
export function animateScroll(top: number, duration: number, easing: string) {
  const from = window.scrollY
  const delta = top - from
  if (Math.abs(delta) < 2) return () => {}

  const ease = bezier(easing)
  const start = performance.now()
  let frame = 0

  const stop = () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("wheel", stop)
    window.removeEventListener("touchstart", stop)
    window.removeEventListener("keydown", stop)
  }
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / duration)
    window.scrollTo({ top: from + delta * ease(progress), behavior: "instant" })
    if (progress < 1) frame = requestAnimationFrame(step)
    else stop()
  }

  window.addEventListener("wheel", stop, { passive: true })
  window.addEventListener("touchstart", stop, { passive: true })
  window.addEventListener("keydown", stop)
  frame = requestAnimationFrame(step)
  return stop
}
