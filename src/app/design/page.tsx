import Link from "next/link"
import { ArrowRight, Palette, Shapes, Square, SquaresFour, TextAa } from "@phosphor-icons/react/ssr"
import { PageHeader } from "@/components/design/page-header"
import { palette } from "@/lib/tokens/colors"
import { typeScale } from "@/lib/tokens/type-scale"

const sections = [
  { href: "/design/colors", title: "Colors", note: `${palette.length} grays, G0 to G900`, icon: Palette },
  { href: "/design/typography", title: "Typography", note: `${typeScale.length} styles in DM Sans`, icon: TextAa },
  { href: "/design/icons", title: "Icons", note: "Phosphor, in six weights", icon: Shapes },
  { href: "/design/radius", title: "Radius", note: "One corner radius: 12px", icon: Square },
  { href: "/design/components", title: "Components", note: "Buttons, badges, chat results and more", icon: SquaresFour },
]

export default function DesignOverview() {
  return (
    <>
      <PageHeader title="Syke design system">
        Everything we build with, in one place: colors, type, icons, radius and components. Each page shows the live code, so
        what you see here is what the product uses.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ href, title, note, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-4 rounded-3xl border border-g30 bg-g10 p-5 transition-colors hover:border-g900"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-g0">
              <Icon size={24} />
            </span>
            <span className="flex-1">
              <span className="block text-title-body">{title}</span>
              <span className="block text-body text-g200">{note}</span>
            </span>
            <ArrowRight size={18} className="text-g100 transition-transform group-hover:translate-x-0.5 group-hover:text-g900" />
          </Link>
        ))}
      </div>
    </>
  )
}
