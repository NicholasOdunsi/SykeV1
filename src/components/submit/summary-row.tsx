"use client"

import { useId } from "react"
import { Warning } from "@phosphor-icons/react"
import { AgreeChip, SourceChip } from "@/components/submit/source-chip"
import type { MergedField } from "@/lib/submission"

/**
 * One detail of the event. Empty says so plainly, a single value shows where it came from, and sources that
 * disagree become a radio choice the person has to make before they can submit.
 */
export function SummaryRow({ field, onChoose }: { field: MergedField; onChoose: (value: string) => void }) {
  const group = useId()
  const { label, values, picked, conflict } = field
  const current = values.find((v) => v.value === picked)

  return (
    <div className="grid grid-cols-[5.25rem_1fr] gap-3 border-b border-border py-3 last:border-b-0 sm:grid-cols-[6.25rem_1fr]">
      <p className="pt-0.5 text-body text-muted-foreground">{label}</p>
      {values.length === 0 ? (
        <p className="text-body text-muted-foreground">Not found yet</p>
      ) : conflict ? (
        <fieldset className="min-w-0 rounded-lg bg-background p-3 ring-1 ring-border">
          <legend className="sr-only">{label}: pick one</legend>
          <p aria-hidden="true" className="flex items-center gap-1.5 text-body-bold">
            <Warning size={16} aria-hidden="true" />
            Your sources disagree. Pick one.
          </p>
          <div className="mt-2 space-y-1.5">
            {values.map((option) => (
              <label key={option.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-muted px-2.5 py-2 text-body-bold">
                <input type="radio" name={`${group}-${field.key}`} value={option.value} onChange={() => onChoose(option.value)} className="size-4 shrink-0 accent-foreground" />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{option.value}</span>
                <span className="flex shrink-0 flex-wrap justify-end gap-1">
                  {option.from.map((format) => (
                    <SourceChip key={format} format={format} />
                  ))}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="min-w-0">
          <p className="line-clamp-3 text-body-bold [overflow-wrap:anywhere]">{picked}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {current?.from.map((format) => (
              <SourceChip key={format} format={format} />
            ))}
            {current && current.from.length > 1 && <AgreeChip />}
            {values.length > 1 && (
              <span className="inline-flex h-6 items-center rounded-lg bg-background px-2 text-xs font-medium">You chose this</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
