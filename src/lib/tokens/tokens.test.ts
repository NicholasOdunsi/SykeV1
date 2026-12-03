import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { contrast, level, palette } from "./colors"
import { typeScale } from "./type-scale"

const css = readFileSync(path.resolve(__dirname, "../../app/globals.css"), "utf8")

describe("palette", () => {
  it.each(palette)("$name is defined in globals.css as $hex", ({ name, hex }) => {
    expect(css).toContain(`--color-${name.toLowerCase()}: ${hex};`)
  })

  it("has no color in the CSS that is missing from the list", () => {
    const inCss = [...css.matchAll(/--color-(g\d+): (#[0-9a-f]{6});/g)].map((m) => m[1])
    expect(inCss).toEqual(palette.map((p) => p.name.toLowerCase()))
  })

  it("computes contrast the way the design spec shows it", () => {
    const g = (n: string) => palette.find((p) => p.name === n)!.hex
    expect(contrast(g("G0"), "#000000").toFixed(2)).toBe("21.00")
    expect(contrast(g("G900"), "#ffffff").toFixed(2)).toBe("18.88")
    expect(contrast(g("G200"), "#ffffff").toFixed(2)).toBe("4.95")
    expect(level(contrast(g("G200"), "#ffffff"))).toBe("AA")
  })
})

describe("type scale", () => {
  it.each(typeScale)("$token has size, line height and weight in globals.css", (t) => {
    expect(css).toContain(`--text-${t.token}: ${t.size}px;`)
    expect(css).toContain(`--text-${t.token}--line-height: ${t.line}px;`)
    expect(css).toContain(`--text-${t.token}--font-weight: ${t.weight};`)
  })
})

describe("radius", () => {
  it("is 12px, and every step resolves to it", () => {
    expect(css).toContain("--radius: 12px;")
    const steps = [...css.matchAll(/--radius-(sm|md|lg|xl|2xl|3xl|4xl): ([^;]+);/g)]
    expect(steps).toHaveLength(7)
    for (const [, , value] of steps) expect(value).toBe("var(--radius)")
  })
})

describe('motion tokens', () => {
  it('defines the strong easing curves from the animate skill', () => {
    expect(css).toContain('--ease-out: cubic-bezier(0.23, 1, 0.32, 1);')
    expect(css).toContain('--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);')
    expect(css).toContain('--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);')
  })

  it('transitions the scale property, which is what Tailwind v4 scale-* sets', () => {
    const util = css.slice(css.indexOf('@utility transition-press'))
    expect(util.slice(0, util.indexOf('}'))).toContain('scale 160ms var(--ease-out)')
  })

  it('never uses transition: all in the press utility', () => {
    const util = css.slice(css.indexOf('@utility transition-press'))
    expect(util.slice(0, util.indexOf('}'))).not.toMatch(/transition:\s*all/)
  })
})
