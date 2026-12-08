import { ThemeToggle } from "@/components/theme/theme-toggle"

/**
 * The theme control in the bottom-left corner of the window. It only shows from the `lg` width up: below that the
 * page is narrow. Only the design pages use it: the chat app's sidebar has the same control in its footer.
 */
export function ThemeSwitcher() {
  return (
    <div data-slot="theme-switcher" className="fixed start-4 bottom-4 z-40 hidden lg:block">
      <ThemeToggle className="shadow-sm" />
    </div>
  )
}
