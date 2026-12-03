import { PlanCard } from "@/components/events/plan-card"
import type { PlanSummary } from "@/lib/schemas"

/** The Plans tab opens with a single horizontal row of personal plans. */
export function PlansView({ plans }: { plans: readonly PlanSummary[] }) {
  return (
    <main data-slot="plans-view" className="mx-auto w-full max-w-3xl px-4 pt-4 pb-5">
      <h1 className="mb-3 text-title-body">My plans</h1>
      {plans.length > 0 ? (
        <ul
          aria-label="My plans"
          className="grid auto-cols-[min(83vw,340px)] snap-x snap-mandatory grid-flow-col gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] sm:auto-cols-[calc((100%_-_0.75rem)/2)] md:auto-cols-[calc((100%_-_1.5rem)/3)] md:[scrollbar-width:thin]"
        >
          {plans.map((plan) => (
            <li key={plan.id} className="min-w-0 snap-start">
              <PlanCard plan={plan} variant="banner" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg bg-muted p-3 text-body text-muted-foreground">
          Plans you save will appear here.
        </p>
      )}
    </main>
  )
}
