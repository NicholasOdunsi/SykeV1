import { CalendarHeart } from "@phosphor-icons/react/ssr"
import { Button } from "@/components/ui/button"

/**
 * Saves a suggested plan and shows when it has already been saved.
 */
export function SavePlanButton({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  return (
    <Button
      type="button"
      disabled={saved}
      onClick={onSave}
      className="h-11 w-full disabled:opacity-100"
    >
      <CalendarHeart weight={saved ? "fill" : "regular"} aria-hidden="true" />
      {saved ? "Plan saved" : "Save plan"}
    </Button>
  )
}
