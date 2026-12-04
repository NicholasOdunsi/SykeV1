import { PlanDetail, type PlanDetailActions } from "@/components/events/plan-detail"
import { DialogScreen } from "@/components/ui/dialog-screen"
import type { PlanDiscovery, PlanSummary } from "@/lib/schemas"

/** The full-screen Plan dialog used by both covers and the chat composer. */
export function PlanDialogContent({ plan, onClose, ...actions }: {
  plan: PlanSummary | PlanDiscovery
  onClose: () => void
} & PlanDetailActions) {
  return (
    <DialogScreen className="[scrollbar-color:var(--color-g60)_transparent] [scrollbar-width:thin] dark:[scrollbar-color:var(--color-g400)_transparent]">
      <PlanDetail plan={plan} onClose={onClose} {...actions} />
    </DialogScreen>
  )
}
