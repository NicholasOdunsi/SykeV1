"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, Palette, Shapes, Square, SquaresFour, TextAa } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

const groups = [
  { title: null, items: [{ href: "/design", label: "Overview", icon: Compass }] },
  {
    title: "Foundations",
    items: [
      { href: "/design/colors", label: "Colors", icon: Palette },
      { href: "/design/typography", label: "Typography", icon: TextAa },
      { href: "/design/icons", label: "Icons", icon: Shapes },
      { href: "/design/radius", label: "Radius", icon: Square },
    ],
  },
  { title: "Building blocks", items: [{ href: "/design/components", label: "Components", icon: SquaresFour }] },
]

export function DesignNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Design system" className="flex gap-6 overflow-x-auto md:flex-col md:gap-6 md:overflow-visible">
      {groups.map((g, i) => (
        <div key={i} className="flex shrink-0 gap-1 md:flex-col">
          {g.title && <div className="hidden px-3 pb-1 text-title-group text-g100 md:block">{g.title}</div>}
          {g.items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-body-bold whitespace-nowrap transition-colors",
                  active ? "bg-g900 text-g0" : "text-g500 hover:bg-g20 hover:text-g900",
                )}
              >
                <Icon size={18} weight={active ? "fill" : "regular"} />
                {label}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
