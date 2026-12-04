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

/** The same title always gets the same colour, so a tile doesn't change between renders. */
export function colorFor(title: string) {
  // FNV-1a, then a final mix so similar titles don't land on the same colour.
  let hash = 2166136261
  for (const char of title) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 16777619)
  hash ^= hash >>> 15
  hash = Math.imul(hash, 2246822507)
  hash ^= hash >>> 13
  return posterFallbackColors[(hash >>> 0) % posterFallbackColors.length]
}
