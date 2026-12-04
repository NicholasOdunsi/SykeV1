import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

// Vitest runs without globals, so Testing Library does not clean up on its own.
afterEach(cleanup)

// jsdom doesn't implement element scrolling; the conversation scrolls itself to the newest message.
Element.prototype.scrollTo = () => {}

// jsdom has no layout, so the carousel (Embla) gets inert stand-ins for what it observes.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })
}
class InertObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
globalThis.ResizeObserver ??= InertObserver
globalThis.IntersectionObserver ??= InertObserver as unknown as typeof IntersectionObserver
