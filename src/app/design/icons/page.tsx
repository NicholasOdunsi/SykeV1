import type { Metadata } from "next"
import {
  ArrowSquareOut, ArrowUp, Bell, CalendarBlank, CalendarHeart, CaretRight, Car, Check, Clock, Compass,
  CurrencyNgn, ForkKnife, Gear, Heart, List, MagnifyingGlass, MapPin, MapTrifold, MusicNotes, PaperPlaneTilt,
  Phone, Plus, ShareNetwork, Sparkle, Sun, Moon, Tag, Ticket, Users, Warning, X,
} from "@phosphor-icons/react/ssr"
import { PageHeader } from "@/components/design/page-header"

export const metadata: Metadata = { title: "Icons" }

const weights = ["thin", "light", "regular", "bold", "fill", "duotone"] as const

type IconComponent = typeof Ticket
const set: [string, IconComponent][] = [
  ["MagnifyingGlass", MagnifyingGlass], ["MapPin", MapPin], ["MapTrifold", MapTrifold], ["CalendarBlank", CalendarBlank],
  ["CalendarHeart", CalendarHeart], ["Ticket", Ticket], ["Heart", Heart], ["ShareNetwork", ShareNetwork],
  ["Clock", Clock], ["Users", Users], ["Sparkle", Sparkle], ["PaperPlaneTilt", PaperPlaneTilt],
  ["ArrowUp", ArrowUp], ["ArrowSquareOut", ArrowSquareOut], ["CaretRight", CaretRight], ["Check", Check],
  ["Plus", Plus], ["X", X], ["Warning", Warning], ["Bell", Bell],
  ["Compass", Compass], ["Car", Car], ["Sun", Sun], ["Moon", Moon],
  ["Tag", Tag], ["CurrencyNgn", CurrencyNgn], ["MusicNotes", MusicNotes], ["ForkKnife", ForkKnife],
  ["Phone", Phone], ["Gear", Gear], ["List", List],
]

export default function IconsPage() {
  return (
    <>
      <PageHeader title="Icons">
        Phosphor. Default weight is regular; use fill for the active or selected state. In client components import
        from <code className="font-mono">@phosphor-icons/react</code>, in server components from{" "}
        <code className="font-mono">@phosphor-icons/react/ssr</code>.
      </PageHeader>

      <section>
        <h2 className="text-title-subsection">Weights</h2>
        <div className="mt-4 flex flex-wrap gap-4">
          {weights.map((w) => (
            <div key={w} className="flex w-24 flex-col items-center gap-2 rounded-2xl border border-g30 bg-g10 py-5">
              <Ticket size={32} weight={w} />
              <span className="text-body text-g200">{w}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-title-subsection">Icons used so far</h2>
        <p className="mt-1 text-body text-g200">The set from the designs we have drawn. Names are the Phosphor export names.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {set.map(([name, Icon]) => (
            <div key={name} className="flex items-center gap-3 rounded-2xl border border-g30 bg-g10 px-4 py-3">
              <Icon size={24} />
              <code className="truncate font-mono text-xs text-g200">{name}</code>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
