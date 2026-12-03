import { ThemeToggle } from "@/components/theme/theme-toggle"

/**
 * The theme control in the bottom-left corner of the window. It only shows from the `lg` width up: below that the
 * composer spans the bottom edge, and the same control is inside the phone menu.
 */
export function ThemeSwitcher() {
  return (
    <div data-slot="theme-switcher" className="fixed start-4 bottom-4 z-40 hidden lg:block">
      <ThemeToggle className="shadow-sm" />
    </div>
  )
}
