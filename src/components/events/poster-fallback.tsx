import { cn } from "@/lib/utils"

/** Fallback poster colours; the first is the orange from the design file. */
export const posterFallbackColors = [
  "#FF8D28",
  "#F0556A",
  "#8B6CFF",
  "#2FB57A",
  "#3D9BE9",
  "#F2B705",
  "#C94FBF",
  "#14B8B8",
] as const

// The grain from the design file (Figma noise, 5% black), as a tile that repeats seamlessly.
const grainTable = `${"1 ".repeat(51)}${"0 ".repeat(49)}`.trim()
const grain = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="173" height="175"><filter id="n" x="0" y="0" width="173" height="175" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.1 0.1" stitchTiles="stitch" numOctaves="3" seed="8615" result="noise"/><feColorMatrix in="noise" type="luminanceToAlpha" result="alpha"/><feComponentTransfer in="alpha" result="steps"><feFuncA type="discrete" tableValues="${grainTable}"/></feComponentTransfer><feComposite operator="in" in2="SourceGraphic" in="steps" result="clipped"/><feFlood flood-color="rgba(0,0,0,0.05)" result="ink"/><feComposite operator="in" in2="clipped" in="ink"/></filter><rect width="173" height="175" fill="#000" filter="url(#n)"/></svg>`,
)}")`

/** The same title always gets the same colour, so a tile doesn't change between renders. */
export function colorFor(title: string) {
  // FNV-1a, then a final mix so similar titles don't land on the same colour.
  let hash = 2166136261
  for (const char of title) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619)
  hash ^= hash >>> 15
  hash = Math.imul(hash, 2246822507)
  hash ^= hash >>> 13
  return posterFallbackColors[(hash >>> 0) % posterFallbackColors.length]
}

/**
 * Stands in for an event poster until a real one exists, so no other event's artwork is borrowed:
 * a grainy colour picked from the palette by the event's title, with the Syke mark engraved into it
 * in the same tint. No text.
 */
export function PosterFallback({ title, className }: { title: string; className?: string }) {
  const color = colorFor(title)
  return (
    <span
      data-slot="poster-fallback"
      aria-hidden="true"
      className={cn("relative isolate block overflow-hidden", className)}
      style={{ backgroundColor: color }}
    >
      {/* The mark darkens the tile where it sits... */}
      <span
        className="absolute inset-0 mix-blend-multiply"
        style={{
          backgroundImage: 'url("/poster-mark.svg")',
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "72% auto",
          opacity: 0.5,
        }}
      />
      {/* ...and this layer puts the poster's own hue back over it, keeping only the shading, so the mark is a deeper shade of the tile and never a grey stamp. */}
      <span className="absolute inset-0 mix-blend-color" style={{ backgroundColor: color }} />
      <span className="absolute inset-0" style={{ backgroundImage: grain, backgroundSize: "173px 175px" }} />
    </span>
  )
}
