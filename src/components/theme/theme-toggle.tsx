"use client"

import { useSyncExternalStore } from "react"
import { Desktop, Moon, Sun, type Icon } from "@phosphor-icons/react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

const options: readonly { value: "light" | "system" | "dark"; label: string; Icon: Icon }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "system", label: "System", Icon: Desktop },
  { value: "dark", label: "Dark", Icon: Moon },
]

const subscribe = () => () => {}

/**
 * Light, System or Dark as a three-way control of icons. System follows the device and is the default.
 * The saved choice isn't known on the server, so nothing is marked selected until the page is in the browser;
 * that keeps the server and browser markup identical.
 * Motion (animate skill): press feedback only, from `transition-press`; the theme itself changes at once, with no
 * cross-fade, so nothing flashes half-light.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const current = inBrowser ? (theme ?? "system") : undefined

  return (
    <div role="radiogroup" aria-label="Theme" data-slot="theme-toggle" className={cn("flex items-center gap-0.5 rounded-full bg-background p-1 ring-1 ring-border", className)}>
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={current === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            "grid size-8 cursor-pointer place-items-center rounded-full text-muted-foreground transition-press outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.94] motion-reduce:active:scale-100",
            current === value && "bg-muted text-foreground",
          )}
        >
          <Icon size={16} weight={current === value ? "fill" : "regular"} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
