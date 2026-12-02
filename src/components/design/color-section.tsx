import { contrast, hexToRgb, level, palette } from "@/lib/tokens/colors"

function Ratio({ value, dark }: { value: number; dark: boolean }) {
  const l = level(value)
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-g0/90 px-2 py-0.5 text-[11px] leading-4 text-g900">
      <span className={`size-2.5 rounded-full border ${dark ? "border-g900 bg-g900" : "border-g50 bg-g0"}`} />
      {value.toFixed(2)}
      {l && <b className="font-semibold">{l}</b>}
    </span>
  )
}

export function ColorSection() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {palette.map(({ name, hex }) => {
        const [r, g, b] = hexToRgb(hex)
        return (
          <div key={name} className="flex items-center gap-5">
            <div
              className="flex h-24 w-56 shrink-0 flex-col justify-center gap-1.5 rounded-2xl border border-g40 px-4"
              style={{ backgroundColor: `var(--color-${name.toLowerCase()})` }}
            >
              <Ratio value={contrast(hex, "#000000")} dark />
              <Ratio value={contrast(hex, "#ffffff")} dark={false} />
            </div>
            <div>
              <div className="text-title-body">{name}</div>
              <div className="text-body text-g100">{hex}</div>
              <div className="text-body text-g100">
                rgb({r}, {g}, {b})
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
