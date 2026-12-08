import type { Metadata } from "next"
import Link from "next/link"
import { DesignNav } from "@/components/design/design-nav"
import { ThemeSwitcher } from "@/components/theme/theme-switcher"

export const metadata: Metadata = {
  title: { default: "Design system · Syke", template: "%s · Syke design system" },
}

export default function DesignLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-6 md:flex-row md:gap-12 md:px-8 md:py-10">
      <aside className="md:sticky md:top-10 md:h-fit md:w-52 md:shrink-0">
        <Link href="/design" className="mb-4 block text-title-body md:mb-8">
          Syke <span className="text-g100">design system</span>
        </Link>
        <DesignNav />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
      <ThemeSwitcher />
    </div>
  )
}
