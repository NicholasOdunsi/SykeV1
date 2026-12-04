"use client"

import { useCallback, useRef, useState } from "react"
import type { Chat } from "@/hooks/use-chats"
import type { CalendarEvent, PlanSummary } from "@/lib/schemas"

/** Keeps each conversation’s current plan and the source of its latest save. */
export function useChatPlanSelection(chatId: Chat["id"], plans: readonly PlanSummary[]) {
  const [selection, setSelection] = useState<Record<Chat["id"], { planId: string; announcement: string }>>({})
  const [event, setEvent] = useState<CalendarEvent | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [arrival, setArrival] = useState<{ event: CalendarEvent; source: DOMRect; chatId: Chat["id"] } | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const source = useRef<DOMRect | null>(null)
  const current = selection[chatId]
  const activePlan = plans.find((plan) => plan.id === current?.planId)
  const clearArrival = useCallback(() => setArrival(null), [])

  function openPicker(picked: CalendarEvent | null, button: HTMLButtonElement, bounds: DOMRect | null = null) {
    opener.current = button
    source.current = bounds
    setEvent(picked)
    setPickerOpen(true)
  }

  function announce(planId: string, announcement: string) {
    setSelection((previous) => ({
      ...previous,
      [chatId]: { planId, announcement },
    }))
  }

  function selectPlan(plan: PlanSummary, added: CalendarEvent | null, animate: boolean, bounds = source.current) {
    announce(plan.id, added ? `Added ${added.title} to ${plan.name}` : `Changed plan to ${plan.name}`)
    setArrival(added && animate && bounds ? { event: added, source: bounds, chatId } : null)
    setPickerOpen(false)
  }

  function reportRemoval(plan: PlanSummary, removed: CalendarEvent) {
    announce(plan.id, `Removed ${removed.title} from ${plan.name}`)
    clearArrival()
  }

  return { activePlan, announcement: current?.announcement, arrival: arrival?.chatId === chatId ? arrival : null, clearArrival, event, opener, openPicker, pickerOpen, setPickerOpen, selectPlan, reportRemoval }
}
