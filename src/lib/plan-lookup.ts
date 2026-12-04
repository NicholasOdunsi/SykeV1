import type { PlanDiscovery, PlanSummary } from "@/lib/schemas"

function words(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? []
}

/** Everything a plan can be found by: its name, category, curator, description, and its events' names and venues. */
function haystack(plan: PlanSummary | PlanDiscovery) {
  const events = plan.events?.flatMap((event) => [event.title, event.venue]) ?? []
  const curator = "creator" in plan ? [plan.creator, plan.description] : []
  return words([plan.name, plan.category ?? "", ...curator, ...events].join(" "))
}

/**
 * The plans a search matches: every word typed has to start some word of the plan, so "det dec" finds
 * "Detty December" while it's still being typed. An empty search matches nothing.
 */
export function searchPlans<T extends PlanSummary | PlanDiscovery>(query: string, plans: readonly T[]): T[] {
  const terms = words(query)
  if (terms.length === 0) return []
  return plans.filter((plan) => {
    const text = haystack(plan)
    return terms.every((term) => text.some((word) => word.startsWith(term)))
  })
}
