"use client"

import { useEffect, useRef, useState } from "react"
import { Tabs } from "@base-ui/react/tabs"
import { FORMAT_ICONS } from "@/components/submit/format-icons"
import { FormatPanel, type FormatActions } from "@/components/submit/format-panel"
import type { SubmissionFormat, SubmissionItem } from "@/lib/schemas"
import { SUBMISSION_FORMATS } from "@/lib/submission"

const tabClass =
  "relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-body-bold text-muted-foreground outline-none transition-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-active:bg-background data-active:text-foreground data-active:shadow-sm"

/**
 * One tab per format, each with a count of what was added there. The row scrolls sideways when it
 * is wider than the screen, so a phone keeps every tab one line and 40px tall.
 */
export function FormatTabs({
  items,
  errors,
  actions,
}: {
  items: readonly SubmissionItem[]
  errors: Partial<Record<SubmissionFormat, string>>
  actions: FormatActions
}) {
  const list = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    const el = list.current
    if (!el) return
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    check()
    el.addEventListener("scroll", check, { passive: true })
    const observer = new ResizeObserver(check)
    observer.observe(el)
    return () => {
      el.removeEventListener("scroll", check)
      observer.disconnect()
    }
  }, [])

  return (
    <Tabs.Root defaultValue="image" className="min-w-0">
      <div className="relative sm:w-fit">
        <Tabs.List
          ref={list}
          aria-label="Add a format"
          className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1 [scrollbar-width:none]"
        >
          {SUBMISSION_FORMATS.map(({ key, label }) => {
            const Icon = FORMAT_ICONS[key]
            const count = items.filter((item) => item.format === key).length
            return (
              <Tabs.Tab key={key} value={key} className={tabClass}>
                <Icon size={16} aria-hidden="true" />
                {label}
                {count > 0 && (
                  <span aria-label={`${count} added`} className="grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1.5 text-xs font-semibold text-background">
                    {count}
                  </span>
                )}
              </Tabs.Tab>
            )
          })}
        </Tabs.List>
        {/* Fades the last tab out while more are off to the right, so it reads as scrollable. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-0 w-8 rounded-e-lg bg-linear-to-r from-transparent to-muted ease-out motion-safe:transition-opacity motion-safe:duration-150 data-[more=false]:opacity-0"
          data-more={more}
        />
      </div>
      {SUBMISSION_FORMATS.map(({ key }) => (
        <Tabs.Panel key={key} value={key} className="mt-4 outline-none">
          <FormatPanel format={key} items={items.filter((item) => item.format === key)} error={errors[key]} actions={actions} />
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  )
}
