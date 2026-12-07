import { Button } from "@/components/ui/button"

export type SubmitStatus = "idle" | "sending" | "error"

/** The line under the details and the Submit button. */
export function SubmitActions({
  note,
  canSubmit,
  status,
  onSubmit,
}: {
  note: string
  canSubmit: boolean
  status: SubmitStatus
  onSubmit: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p role={status === "error" ? "alert" : undefined} className="text-body text-muted-foreground">
        {status === "error" ? "Couldn't submit. Try again." : note}
      </p>
      <Button type="button" disabled={!canSubmit || status === "sending"} onClick={onSubmit} className="shrink-0">
        Submit event
      </Button>
    </div>
  )
}
