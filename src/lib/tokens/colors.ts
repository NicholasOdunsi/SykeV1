/**
 * Syke grayscale palette. The CSS in src/app/globals.css is the source of
 * truth; this list mirrors it for the design preview and is checked against
 * the CSS by tokens.test.ts.
 */
export const palette = [
  { name: "G0", hex: "#ffffff" },
  { name: "G10", hex: "#fafafa" },
  { name: "G20", hex: "#f5f5f5" },
  { name: "G30", hex: "#ececec" },
  { name: "G40", hex: "#e0e0e0" },
  { name: "G50", hex: "#c4c4c4" },
  { name: "G60", hex: "#b5b5b5" },
  { name: "G70", hex: "#a9a9a9" },
  { name: "G80", hex: "#9b9b9b" },
  { name: "G90", hex: "#8d8d8d" },
  { name: "G100", hex: "#7e7e7e" },
  { name: "G200", hex: "#707070" },
  { name: "G300", hex: "#626262" },
  { name: "G400", hex: "#565656" },
  { name: "G500", hex: "#484848" },
  { name: "G600", hex: "#3c3c3c" },
  { name: "G700", hex: "#2b2b2b" },
  { name: "G800", hex: "#1d1d1d" },
  { name: "G900", hex: "#111111" },
] as const

export type PaletteName = (typeof palette)[number]["name"]

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.x contrast ratio between two hex colors. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** WCAG level for normal text: AAA 7+, AA 4.5+, AA large 3+. */
export function level(ratio: number): "AAA" | "AA" | "AA large" | null {
  if (ratio >= 7) return "AAA"
  if (ratio >= 4.5) return "AA"
  if (ratio >= 3) return "AA large"
  return null
}
