/**
 * The dot-grid pictures beside Syke's "thinking" line: a 9×9 grid where lit dots draw a small icon for what Syke
 * is doing (a calendar, a ticket, a note…). Pure data and maths; `SykeThinking` draws it.
 */

export const GRID = 9

const art = {
  calendar: [
    ".#.....#.",
    "#########",
    "#########",
    "#.......#",
    "#.#.#.#.#",
    "#.......#",
    "#.#.#.#.#",
    "#.......#",
    "#########",
  ],
  ticket: [
    ".........",
    "#########",
    "#.....#.#",
    "#.......#",
    "......#..",
    "#.......#",
    "#.....#.#",
    "#########",
    ".........",
  ],
  music: [
    "...######",
    "...######",
    "...#....#",
    "...#....#",
    "...#....#",
    ".###..###",
    "####.####",
    "####.####",
    ".##...##.",
  ],
  search: [
    "..###....",
    ".#...#...",
    "#.....#..",
    "#.....#..",
    "#.....#..",
    ".#...#...",
    "..###.#..",
    ".......#.",
    "........#",
  ],
  pin: [
    "..#####..",
    ".#.....#.",
    "#...#...#",
    "#..###..#",
    "#...#...#",
    ".#.....#.",
    "..#...#..",
    "...#.#...",
    "....#....",
  ],
  car: [
    ".........",
    "..#####..",
    ".#.....#.",
    "#.......#",
    "#########",
    "#########",
    ".##...##.",
    ".##...##.",
    ".........",
  ],
  list: [
    ".........",
    "##.######",
    ".........",
    "##.######",
    ".........",
    "##.#####.",
    ".........",
    "##.###...",
    ".........",
  ],
  people: [
    ".........",
    ".##...##.",
    ".##...##.",
    ".........",
    "####.####",
    "####.####",
    "####.####",
    ".........",
    ".........",
  ],
  page: [
    ".#####...",
    ".#...##..",
    ".#....##.",
    ".#.###.#.",
    ".#.....#.",
    ".#.###.#.",
    ".#.....#.",
    ".#######.",
    ".........",
  ],
  sparkle: [
    "....#....",
    "....#....",
    "...###...",
    "..#####..",
    "#########",
    "..#####..",
    "...###...",
    "....#....",
    "....#....",
  ],
} satisfies Record<string, readonly string[]>

export type ThinkingGlyph = keyof typeof art

/** Each glyph as 81 levels, row by row: 1 for a lit dot, 0 for an unlit one. */
export const glyphs = Object.fromEntries(
  Object.entries(art).map(([name, rows]): [string, readonly number[]] => [name, rows.flatMap((row) => [...row].map((cell) => (cell === "#" ? 1 : 0)))]),
) as Record<ThinkingGlyph, readonly number[]>

// First match wins, so the specific words sit above the general ones ("Searching DOT Tix" is about tickets).
const rules: readonly [RegExp, ThinkingGlyph][] = [
  [/ticket|tix|tier|price|cost/i, "ticket"],
  [/lineup|perform|artist|music|playlist/i, "music"],
  [/calendar|weekend|date|december|tonight|today|schedule/i, "calendar"],
  [/ride|road|traffic|drive/i, "car"],
  [/map|route|near|pin|venue|where/i, "pin"],
  [/group|friends|together/i, "people"],
  [/source|official|page|article/i, "page"],
  [/collat|order|lining|shortlist|curat|sort/i, "list"],
  [/search|look|find|check|gather/i, "search"],
]

/** The picture for a status line, from its words. Anything unmatched gets the sparkle. */
export function glyphForStatus(status: string): ThinkingGlyph {
  return rules.find(([pattern]) => pattern.test(status))?.[1] ?? "sparkle"
}

/** How long one dot takes to change, and the most it waits before starting, in seconds. */
const DOT_MORPH = 0.32
const DOT_SCATTER = 0.26

// A fixed scatter per dot (not random each time) so the dissolve looks the same on every change.
const scatter = Array.from({ length: GRID * GRID }, (_, i) => {
  const hash = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return hash - Math.floor(hash)
})

const easeOut = (t: number) => 1 - (1 - t) ** 3

/**
 * Every dot's lit level (0–1) `elapsed` seconds after the picture changed from `from` to `to`. Each dot starts
 * at its own small delay, so the old picture dissolves into the new one rather than switching all at once.
 */
export function morphLevels(from: readonly number[], to: readonly number[], elapsed: number): number[] {
  return to.map((target, i) => {
    const t = Math.min(1, Math.max(0, (elapsed - scatter[i] * DOT_SCATTER) / DOT_MORPH))
    return from[i] + (target - from[i]) * easeOut(t)
  })
}

/**
 * The brightness of a lit dot at `seconds`: a soft wave that runs diagonally across the grid, so the picture
 * looks alive while Syke works. Between 0.55 and 1.
 */
export function shimmer(index: number, seconds: number): number {
  const row = Math.floor(index / GRID)
  const col = index % GRID
  return 0.775 + 0.225 * Math.sin(seconds * 3.2 - (row + col) * 0.55)
}
