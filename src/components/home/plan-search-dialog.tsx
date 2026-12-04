"use client"

import { useState, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { CaretLeft, Key } from "@phosphor-icons/react"
import { PlanBanner } from "@/components/events/plan-banner"
import { Button } from "@/components/ui/button"
import { DialogScreen } from "@/components/ui/dialog-screen"
import { Input } from "@/components/ui/input"
import { findPlanByCode, formatJoinCode, looksLikeJoinCode, normalizeJoinCode } from "@/lib/plan-code"
import { searchPlans } from "@/lib/plan-lookup"
import { PlanCategorySchema, type PlanDiscovery, type PlanSummary } from "@/lib/schemas"

type PlanSearchDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  plans: readonly PlanSummary[]
  discover: readonly PlanDiscovery[]
  /** Private plans a code opens. Search never lists them. */
  joinable: readonly PlanSummary[]
  onJoin: (plan: PlanSummary) => void
  /** How a found plan is drawn: your own as a cover, someone else's as a frame. */
  renderPlan: (plan: PlanSummary | PlanDiscovery, own: boolean) => ReactNode
}

function Results({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-6">
      <h2 className="mb-3 text-body-bold">{title}</h2>
      <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
    </section>
  )
}

function Suggestions({ title, items, onPick }: { title: string; items: readonly string[]; onPick: (text: string) => void }) {
  if (items.length === 0) return null
  return (
    <section aria-label={title} className="mt-8 first:mt-6">
      <h2 className="mb-3 text-body-bold">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item}>
            <Button type="button" variant="secondary" size="sm" onClick={() => onPick(item)}>{item}</Button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Before anything is typed: ways in (moods, your own plans) and what a code does. */
function EmptyState({ plans, onPick }: { plans: readonly PlanSummary[]; onPick: (text: string) => void }) {
  return (
    <>
      <Suggestions title="Browse by mood" items={PlanCategorySchema.options} onPick={onPick} />
      <Suggestions title="Your plans" items={plans.map((plan) => plan.name)} onPick={onPick} />
      <section aria-label="Join with a code" className="mt-8 flex items-start gap-3 rounded-lg bg-muted p-4">
        <Key size={24} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <h2 className="text-body-bold">Got a code?</h2>
          <p className="mt-0.5 text-body text-muted-foreground">
            Type the 8-character code someone sent you, like <span className="font-mono tracking-wider">XXXX XXXX</span>, to see their plan and join it.
          </p>
        </div>
      </section>
    </>
  )
}

function SearchBody({ plans, discover, joinable, onJoin, onClose, renderPlan }: Omit<PlanSearchDialogProps, "open" | "onOpenChange"> & { onClose: () => void }) {
  const [query, setQuery] = useState("")
  const mine = searchPlans(query, plans)
  const curated = searchPlans(query, discover).filter((plan) => !plans.some(({ id }) => id === plan.id))
  const typedCode = looksLikeJoinCode(query)
  const codePlan = typedCode ? findPlanByCode(query, joinable) : undefined
  const alreadyIn = codePlan ? plans.some(({ id }) => id === codePlan.id) : false
  const nothing = query.trim() !== "" && mine.length === 0 && curated.length === 0
  const unknownCode = typedCode && !codePlan && nothing

  return (
    <>
      <header className="sticky top-0 z-10 bg-background pt-[max(1.25rem,env(safe-area-inset-top,0px))] pb-3 sm:pt-6">
        <div className="mx-auto flex w-full max-w-4xl items-center gap-1 px-2 sm:px-6">
          <Dialog.Close render={<Button type="button" variant="ghost" size="icon" aria-label="Close search" className="sm:-ms-2.5" />}>
            <CaretLeft aria-hidden="true" />
          </Dialog.Close>
          <Dialog.Title className="sr-only">Search plans</Dialog.Title>
          <Dialog.Description className="sr-only">Find a plan by name, curator or event, or enter a code to join one.</Dialog.Description>
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search plans or enter a code"
            aria-label="Search plans or enter a code"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            autoFocus
          />
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl flex-1 px-4 pb-10 sm:px-6">
        {query.trim() === "" && <EmptyState plans={plans} onPick={setQuery} />}

        {codePlan && (
          <section aria-label="Plan with this code" className="mt-6 max-w-sm">
            <h2 className="mb-3 text-body-bold">Plan with code {formatJoinCode(normalizeJoinCode(query))}</h2>
            <div aria-hidden="true" className="pointer-events-none">
              <PlanBanner plan={codePlan} />
            </div>
            <p className="mt-3 text-body text-muted-foreground">
              {codePlan.memberCount} {codePlan.memberCount === 1 ? "person is" : "people are"} in this plan.
            </p>
            {alreadyIn ? (
              <p className="mt-3 text-body-bold">You’re already in this plan.</p>
            ) : (
              <Button
                type="button"
                size="lg"
                className="mt-3 w-full"
                onClick={() => {
                  onJoin(codePlan)
                  onClose()
                }}
              >
                Join plan
              </Button>
            )}
          </section>
        )}

        {unknownCode && (
          <p role="status" className="mt-6 text-body text-muted-foreground">
            No plan has the code {formatJoinCode(normalizeJoinCode(query))}. Check it and try again.
          </p>
        )}

        {nothing && !typedCode && <p role="status" className="mt-6 text-body text-muted-foreground">No plans match “{query.trim()}”.</p>}

        {mine.length > 0 && (
          <Results title="Your plans">
            {mine.map((plan) => <li key={plan.id} className="flex min-w-0">{renderPlan(plan, true)}</li>)}
          </Results>
        )}
        {curated.length > 0 && (
          <Results title="Curated plans">
            {curated.map((plan) => <li key={plan.id} className="flex min-w-0">{renderPlan(plan, false)}</li>)}
          </Results>
        )}
      </div>
    </>
  )
}

/**
 * Find a plan or join one with a code, in one field. Typing searches your plans and the curated ones by
 * name, curator, category and event. A code that opens a private plan shows that plan with a Join plan
 * button; private plans never appear in search results. Closes with the content, so it starts empty.
 */
export function PlanSearchDialog({ open, onOpenChange, ...body }: PlanSearchDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <DialogScreen>
        <SearchBody {...body} onClose={() => onOpenChange(false)} />
      </DialogScreen>
    </Dialog.Root>
  )
}
