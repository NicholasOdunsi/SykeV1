import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

// Vitest runs without globals, so Testing Library does not clean up on its own.
afterEach(cleanup)

// jsdom doesn't implement element scrolling; the conversation scrolls itself to the newest message.
Element.prototype.scrollTo = () => {}
