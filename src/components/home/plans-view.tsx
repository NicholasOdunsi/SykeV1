"use client"

import { useState, type ReactNode } from "react"
import { MagnifyingGlass, Plus } from "@phosphor-icons/react"
import type { EventPlanDestinations } from "@/components/events/add-event-to-plan-button"
import { PlanCard } from "@/components/events/plan-card"
import { NewPlanDialog } from "@/components/events/new-plan-dialog"
import { PlanSearchDialog } from "@/components/home/plan-search-dialog"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselDots, CarouselItem } from "@/components/ui/carousel"
import type { PlanCollaborator, PlanDiscovery, PlanSummary } from "@/lib/schemas"

type PlansViewProps = {
  plans: readonly PlanSummary[]
  discover?: readonly PlanDiscovery[]
  destinations?: EventPlanDestinations
  /** A curated plan was remixed in the New plan dialog; adds the plan made there to yours. */
  onSavePlan?: (plan: PlanSummary) => void
  /** Your own plan was removed from its opened view. */
  onRemovePlan?: (plan: PlanSummary) => void
  /** The people invited to one of your plans changed. */
  onInvitedChange?: (plan: PlanSummary, invited: PlanCollaborator[]) => void
  /** Private plans a code opens, for the search page's Join plan. */
  joinable?: readonly PlanSummary[]
  /** Someone joined a plan with its code; adds it to yours. */
  onJoinPlan?: (plan: PlanSummary) => void
  /** Your own plan got a new code, so the old one stops working. */
  onNewCode?: (plan: PlanSummary) => void
  /** Called with the plan made in the New plan dialog. Without it there is no New plan button. */
  onCreatePlan?: (plan: PlanSummary) => void
}

function SectionTitle({ id, children, action }: { id: string; children: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
      <h2 id={id} className="text-title-body">{children}</h2>
      {action}
    </div>
  )
}

/**
 * The Plans tab. Your own plans swipe as a carousel of covers, the next one peeking in so it reads as
 * swipeable, with a search button and a "New plan" button beside its heading. Plans by other people sit below as framed posters, one
 * column on a phone and more as the screen widens; opening one shows its timeline and calendar, with copy in the header.
 */
export function PlansView({ plans, discover = [], destinations, joinable = [], onJoinPlan, onNewCode, onSavePlan, onRemovePlan, onInvitedChange, onCreatePlan }: PlansViewProps) {
  const [creating, setCreating] = useState(false)
  const [searching, setSearching] = useState(false)
  // One gap (16px) for the carousel and the grid below, so their columns line up edge to edge.
  const slide = "flex basis-[70%] pl-4 sm:basis-1/2 lg:basis-1/3"
  const mine = (plan: PlanSummary) => (
    <PlanCard
      plan={plan}
      variant="banner"
      className="max-w-none"
      destinations={destinations}
      onRemove={onRemovePlan && (() => onRemovePlan(plan))}
      onNewCode={onNewCode && (() => onNewCode(plan))}
      onInvitedChange={onInvitedChange && ((invited) => onInvitedChange(plan, invited))}
    />
  )
  const curated = (plan: PlanSummary | PlanDiscovery) => (
    <PlanCard plan={plan} variant="frame" className="max-w-none" onRemix={onSavePlan} destinations={destinations} />
  )
  return (
    <main data-slot="plans-view" className="mx-auto w-full max-w-4xl px-4 pt-4 pb-10 sm:px-6 sm:pt-10">
      <h1 className="sr-only">Plans</h1>
      <section aria-labelledby="my-plans">
        <SectionTitle
          id="my-plans"
          action={(
            <div className="flex items-center gap-3">
              <Button size="icon-sm" variant="ghost" aria-label="Search plans" className="text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent" onClick={() => setSearching(true)}>
                <MagnifyingGlass aria-hidden="true" />
              </Button>
              {onCreatePlan && (
                <Button size="sm" variant="ghost" className="px-0 text-muted-foreground has-data-[icon=inline-start]:pl-0 hover:bg-transparent hover:text-foreground dark:hover:bg-transparent" onClick={() => setCreating(true)}>
                  <Plus aria-hidden="true" />
                  New plan
                </Button>
              )}
            </div>
          )}
        >
          Your plans
        </SectionTitle>
        {/* On a phone the carousel runs to the screen edge (-mr-4 cancels the page padding), so the next card is cut by the screen, not by a margin. */}
        <Carousel opts={{ align: "start", containScroll: "trimSnaps" }} aria-label="My plans" className="-mr-4 sm:mr-0">
          <CarouselContent className="-ml-4">
            {plans.map((plan) => (
              <CarouselItem key={plan.id} className={slide}>
                {mine(plan)}
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselDots className="pr-4 sm:pr-0" />
        </Carousel>
      </section>
      {discover.length > 0 && (
        <section aria-labelledby="curated-plans" className="mt-6 sm:mt-10">
          <SectionTitle id="curated-plans">Explore curated plans</SectionTitle>
          <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3">
            {discover.map((plan) => (
              <li key={plan.id} className="flex min-w-0">
                {curated(plan)}
              </li>
            ))}
          </ul>
        </section>
      )}
      <PlanSearchDialog
        open={searching}
        onOpenChange={setSearching}
        plans={plans}
        discover={discover}
        joinable={joinable}
        onJoin={(plan) => onJoinPlan?.(plan)}
        renderPlan={(plan, own) => (own ? mine(plan) : curated(plan))}
      />
      {onCreatePlan && <NewPlanDialog open={creating} onOpenChange={setCreating} onCreate={onCreatePlan} />}
    </main>
  )
}
