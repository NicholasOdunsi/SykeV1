"use client"

import { Tabs } from "@base-ui/react/tabs"
import { PLANS_ENABLED } from "@/lib/plans-feature"

const tabClass = "flex h-[38px] min-w-[70px] cursor-pointer items-center justify-center rounded-full px-[18px] text-body-bold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-active:bg-foreground data-active:text-background aria-disabled:cursor-default aria-disabled:opacity-50"

/** Keeps both destinations visible while Plans is disabled. */
export function HomeTopBar() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-40 flex justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top,0px))]">
      <Tabs.List
        aria-label="Ask Syke and Plans"
        activateOnFocus
        className="pointer-events-auto flex gap-0.5 rounded-full bg-background p-1 shadow-sm ring-1 ring-border"
      >
        <Tabs.Tab value="syke" data-value="syke" className={tabClass}>Ask Syke</Tabs.Tab>
        <Tabs.Tab value="plans" data-value="plans" className={tabClass} disabled={!PLANS_ENABLED}>Plans</Tabs.Tab>
      </Tabs.List>
    </header>
  )
}
