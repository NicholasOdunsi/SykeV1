"use client"

import { useState } from "react"
import { Plus } from "@phosphor-icons/react"
import { PlanCard } from "@/components/events/plan-card"
import { NewPlanDialog } from "@/components/events/new-plan-dialog"
import { Button } from "@/components/ui/button"
import type { PlanSummary } from "@/lib/schemas"

/** Opens the New plan dialog for real, and shows each plan it makes as a cover. */
export function NewPlanDemo() {
  const [open, setOpen] = useState(false)
  const [made, setMade] = useState<PlanSummary[]>([])
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Plus aria-hidden="true" />
        New plan
      </Button>
      <NewPlanDialog open={open} onOpenChange={setOpen} onCreate={(plan) => setMade((previous) => [plan, ...previous])} />
      {made.length > 0 && (
        <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {made.map((plan) => <PlanCard key={plan.id} plan={plan} className="max-w-none" />)}
        </div>
      )}
    </div>
  )
}
