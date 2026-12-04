/** Banner artwork (wider than this) keeps its words on the right, so small crops aim there. */
const BANNER = 1.5

/**
 * Where a poster is anchored when it is cropped into a small box: the middle-top of a portrait, the right
 * of a banner, because that's where a banner puts the name and the date. `posterAspect` is width ÷ height.
 */
export function posterObjectPosition(posterAspect?: number) {
  return posterAspect !== undefined && posterAspect > BANNER ? "72% 50%" : "50% 38%"
}
