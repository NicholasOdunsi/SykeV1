import { discoverPlanExamples } from "@/lib/mocks/plans"
import type { ChatPart, PlanDiscovery, PlanSummary } from "@/lib/schemas"

const requestWords = new Set([
  "a", "about", "any", "are", "at", "by", "can", "could", "do", "events", "find", "for", "from", "get", "give", "have",
  "i", "in", "is", "look", "me", "my", "on", "our", "plan", "plans", "please", "saved", "search", "show", "some",
  "suggest", "syke", "that", "the", "this", "to", "us", "want", "what", "with", "would", "you",
])

const similarTerms = new Map([
  ["affordable", ["budget", "free"]],
  ["cheap", ["budget", "free"]],
  ["concert", ["music"]],
  ["concerts", ["music"]],
  ["party", ["nightlife"]],
  ["parties", ["nightlife"]],
  ["rave", ["nightlife"]],
  ["raves", ["nightlife"]],
])

function words(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/['’]s\b/g, "").match(/[\p{L}\p{N}]+/gu) ?? []
}

function matches(plan: PlanSummary | PlanDiscovery, terms: readonly string[]) {
  const eventWords = plan.events?.flatMap((event) => [event.title, event.venue]) ?? []
  const people = plan.collaborators?.map((person) => person.email.split("@")[0]) ?? []
  const extra = "creator" in plan ? [plan.creator, plan.description] : []
  const hasFreeEvent = plan.events?.some((event) => event.priceLabel.toLowerCase() === "free")
  const haystack = new Set(words([plan.name, plan.category, ...people, ...eventWords, ...extra, hasFreeEvent ? "free" : ""].join(" ")))
  return terms.every((term) => haystack.has(term) || similarTerms.get(term)?.some((other) => haystack.has(other)))
}

/** Looks up existing plans using the same saved and discovery data as the Plans tab. */
export function findPlanReply(prompt: string, saved: readonly PlanSummary[]): readonly ChatPart[] {
  const query = words(prompt)
  const terms = query.filter((word) => !requestWords.has(word))
  const own = query.some((word, index) => word === "saved" || (
    (word === "my" || word === "our") && /^plans?$/.test(query[index + 1] ?? "")
  ))
  const candidates = own ? saved : [...discoverPlanExamples, ...saved]
  const unique = new Map(candidates.map((plan) => [plan.id, plan]))
  const results = [...unique.values()].filter((plan) => matches(plan, terms)).slice(0, 3)
  if (results.length === 0) {
    return [{ type: "text", text: own ? "I couldn't find a saved plan that matches." : "I couldn't find a matching plan." }]
  }
  return [
    { type: "text", text: results.length === 1 ? "Here’s a plan that matches." : "Here are a few plans that match." },
    ...results.map((plan): ChatPart => ({ type: "plan", plan })),
  ]
}
