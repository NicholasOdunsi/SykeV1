import { Check } from "@phosphor-icons/react/ssr"
import { FORMAT_ICONS } from "@/components/submit/format-icons"
import type { SubmissionFormat } from "@/lib/schemas"
import { SUBMISSION_FORMATS } from "@/lib/submission"

const chip = "inline-flex h-6 items-center gap-1 rounded-lg bg-background px-2 text-xs font-medium text-foreground"

/** "This value came from the poster / CSV row / link", one chip per source. */
export function SourceChip({ format }: { format: SubmissionFormat }) {
  const Icon = FORMAT_ICONS[format]
  const label = SUBMISSION_FORMATS.find((f) => f.key === format)?.source
  return (
    <span className={chip}>
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  )
}

/** Shown when two or more sources gave the same value. */
export function AgreeChip() {
  return (
    <span className={chip}>
      <Check size={12} aria-hidden="true" />
      Sources agree
    </span>
  )
}
