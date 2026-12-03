import type { Viewport } from "next"
import { HomeScreen } from "@/components/home/home-screen"

// The phone's status bar follows the page's grey, not the app-wide white (G10 in light mode).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
}

export default function HomePage() {
  return <HomeScreen />
}
