"use client"

import { useEffect, useRef, useState } from "react"
import { Tabs } from "@base-ui/react/tabs"
import { ChatPlanPill } from "@/components/chat/chat-plan-pill"
import { Composer } from "@/components/chat/composer"
import { EventPlanPicker } from "@/components/chat/event-plan-picker"
import { MessageParts } from "@/components/chat/message-parts"
import { SykeThinking } from "@/components/chat/syke-thinking"
import { UserMessage } from "@/components/chat/user-message"
import type { EventPlanControls } from "@/components/events/event-plan-button"
import { HomeMenu } from "@/components/home/home-menu"
import { HomeTopBar } from "@/components/home/home-top-bar"
import { PlansView } from "@/components/home/plans-view"
import { PromptSuggestions, type Prompt } from "@/components/home/prompt-suggestions"
import { Button } from "@/components/ui/button"
import { useChats } from "@/hooks/use-chats"
import { useChatPlanSelection } from "@/hooks/use-chat-plan-selection"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import type { ChatEngine } from "@/lib/chat/engine"
import { mockEngine } from "@/lib/chat/mock-engine"
import { discoverPlanExamples, joinablePlanExamples, planExamples } from "@/lib/mocks/plans"
import { generateJoinCode } from "@/lib/plan-code"
import { findPlanEventIndex } from "@/lib/plan-events"
import { PLANS_ENABLED } from "@/lib/plans-feature"
import type { CalendarEvent, PlanCollaborator, PlanDiscovery, PlanSummary } from "@/lib/schemas"
import { cn } from "@/lib/utils"

const starterPrompts: readonly Prompt[] = [
  { label: "Plan my weekend for me", iconSrc: "/home/plan.svg" },
  { label: "See events around me", iconSrc: "/home/around.svg" },
  { label: "Curate events with my friends", iconSrc: "/home/friends.svg" },
]

const planLookup = /\b(?:find|search|show|browse|look for|see)\b[^.!?]*\bplans?\b|\b(?:my|our|saved) plans\b/i

/**
 * The first screen shows the welcome, composer and
 * starter questions gathered in the middle (empty), or the conversation with the composer docked at
 * the bottom (after the first message). One centred column from phone to desktop, so it only has to be
 * wide enough to read, never to fill (the conversation's scroller is the exception: it spans the window
 * so its scrollbar is at the far right). Auto margins split the free space above and below the welcome
 * and composer; the composer is the same element before and after, so it keeps its text and focus
 * when it moves.
 * Replies come from `engine` (the scripted one by default; tests and, later, the AI pass their own).
 * While one is on the way the particle dancer and a line saying what Syke is up to show, and the send
 * button becomes Stop. Several chats can be open: the menu lists them,
 * starts a new chat and switches between them, and a chat keeps working while you look at another.
 */
export function HomeScreen({ engine = mockEngine, plans = planExamples, discover = discoverPlanExamples, joinable = joinablePlanExamples }: { engine?: ChatEngine; plans?: readonly PlanSummary[]; discover?: readonly PlanDiscovery[]; joinable?: readonly PlanSummary[] }) {
  const { chats, active, newChat, select, send, stop } = useChats(engine)
  const [view, setView] = useState<"syke" | "plans">("syke")
  const [localPlans, setLocalPlans] = useState<PlanSummary[]>([])
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set())
  const [invites, setInvites] = useState<Record<string, PlanCollaborator[]>>({})
  const [eventEdits, setEventEdits] = useState<Record<string, Pick<PlanSummary, "events" | "eventCount">>>({})
  const [codes, setCodes] = useState<Record<string, string>>({})
  const personalPlans = [...localPlans, ...plans]
    .filter((plan) => !removed.has(plan.id))
    .map((plan) => ({ ...plan, ...eventEdits[plan.id], ...(codes[plan.id] ? { joinCode: codes[plan.id] } : {}) }))
    .map((plan) => (invites[plan.id] ? { ...plan, collaborators: invites[plan.id], memberCount: 1 + invites[plan.id].length } : plan))
  const destinations = { plans: personalPlans, onSavedChange: setEventSaved, onCreate: savePlan }
  const chatPlan = useChatPlanSelection(active.id, personalPlans)
  const savedPlanIds = new Set(personalPlans.map((plan) => plan.id))
  const messages = active.messages
  const status = active.status
  const log = useRef<HTMLDivElement>(null)
  const shell = useRef<HTMLDivElement>(null)
  const lastScrolled = useRef<{ messages: typeof messages; busy: boolean } | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  const empty = messages.length === 0
  const busy = status !== null
  const history = chats.filter((chat) => chat.messages.length > 0).map((chat) => ({ id: chat.id, title: chat.title, working: chat.status !== null }))

  function savePlan(plan: PlanSummary) {
    setRemoved((previous) => {
      if (!previous.has(plan.id)) return previous
      const next = new Set(previous)
      next.delete(plan.id)
      return next
    })
    if (plans.some(({ id }) => id === plan.id)) return
    setLocalPlans((previous) => previous.some(({ id }) => id === plan.id) ? previous : [plan, ...previous])
  }

  function removePlan(plan: PlanSummary) {
    setRemoved((previous) => new Set(previous).add(plan.id))
    setLocalPlans((previous) => previous.filter(({ id }) => id !== plan.id))
    setEventEdits((previous) => {
      const next = { ...previous }
      delete next[plan.id]
      return next
    })
  }

  function setEventSaved(plan: PlanSummary, event: CalendarEvent, saved: boolean) {
    setEventEdits((previous) => {
      const current = previous[plan.id] ?? plan
      const events = current.events ?? []
      const index = findPlanEventIndex(events, event)
      if (saved === (index >= 0)) return previous
      const updated = [...events]
      if (saved) updated.push({ ...event, addedBy: "You" })
      else updated.splice(index, 1)
      return {
        ...previous,
        [plan.id]: { events: updated, eventCount: current.eventCount + updated.length - events.length },
      }
    })
  }

  function sendFromComposer(text: string) {
    void send(text, PLANS_ENABLED && planLookup.test(text) ? { type: "plans", saved: personalPlans } : undefined)
  }

  const saveChatEvent: EventPlanControls["onToggle"] = (event, trigger, source) => {
    const plan = chatPlan.activePlan
    if (!plan) {
      chatPlan.openPicker(event, trigger, source)
      return
    }
    const saved = findPlanEventIndex(plan.events ?? [], event) >= 0
    setEventSaved(plan, event, !saved)
    if (saved) chatPlan.reportRemoval(plan, event)
    else chatPlan.selectPlan(plan, event, !reducedMotion, source)
  }

  function updateInvites(plan: PlanSummary, invited: PlanCollaborator[]) {
    setInvites((previous) => ({ ...previous, [plan.id]: invited }))
  }

  // Publish the composer's height. A full-screen map runs under the composer (which floats above it, z-60),
  // and lifts its cards and controls by this much so the composer never covers them.
  useEffect(() => {
    const element = shell.current
    const composer = element?.querySelector("[data-slot=composer-dock]")
    if (!element || !composer || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      const height = composer.getBoundingClientRect().height
      if (height > 0) element.style.setProperty("--composer-h", `${height}px`)
    })
    observer.observe(composer)
    return () => observer.disconnect()
  }, [])

  // A reply can arrive while Plans is open. Scroll to it when chat is visible again.
  useEffect(() => {
    if (view !== "syke" || !log.current) return
    if (lastScrolled.current?.messages === messages && lastScrolled.current.busy === busy) return
    lastScrolled.current = { messages, busy }
    log.current.scrollTo({ top: log.current.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" })
  }, [messages, busy, reducedMotion, view])

  return (
    // Barely-off white (G10) rather than pure white. Pinned to the window, so the page itself never
    // scrolls: only the conversation does, and the header and composer stay where they are.
    <Tabs.Root
      ref={shell}
      value={view}
      onValueChange={(value) => setView(PLANS_ENABLED && value === "plans" ? "plans" : "syke")}
      className="fixed inset-0 overflow-hidden bg-g10 [--fade:var(--color-g10)] dark:bg-background dark:[--fade:var(--background)]"
    >
      <HomeTopBar />
      <Tabs.Panel
        value="syke"
        keepMounted
        className="absolute inset-0 outline-none motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-out motion-safe:data-starting-style:-translate-x-full motion-safe:data-ending-style:-translate-x-full"
      >
        {/* The conversation scrolls across the full width, so its scrollbar sits at the window's far right
            with no track. It runs under the header and the composer, which it fades into (below). */}
        {!empty && (
          <div
            ref={log}
            role="log"
            aria-label="Conversation"
            className="absolute inset-0 overflow-y-auto pt-24 pb-[max(8rem,calc(var(--composer-h,0px)+2rem))] [scrollbar-color:var(--color-g50)_transparent] [scrollbar-width:thin]"
          >
            <div className="mx-auto w-full max-w-3xl space-y-3 px-4">
              {messages.map((message) =>
                message.role === "user"
                  ? <UserMessage key={message.id} text={message.text} />
                  : <MessageParts
                    key={message.id}
                    parts={message.parts}
                    onSavePlan={savePlan}
                    savedPlanIds={savedPlanIds}
                    destinations={destinations}
                    planControls={PLANS_ENABLED ? { activePlan: chatPlan.activePlan, onToggle: saveChatEvent } : undefined}
                  />,
              )}
              {status !== null && <SykeThinking status={status} />}
            </div>
          </div>
        )}

        {/* The chat's edges: the page colour fading in over the top and bottom, so messages dissolve into the
            header and composer instead of being cut off. Gradients, not a mask: a mask would trap a
            full-screen map beneath them. */}
        {!empty && (
          <>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-(--fade) from-55% to-transparent" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[max(8rem,calc(var(--composer-h,0px)+2rem))] bg-linear-to-t from-(--fade) from-50% to-transparent" />
          </>
        )}

        {/* Once the chat starts, only the composer takes clicks, so the wheel falls through to the conversation. */}
        <main
          data-slot="home-screen"
          className={cn("relative mx-auto flex h-full w-full max-w-3xl flex-col", empty ? "pt-16" : "pointer-events-none *:pointer-events-auto")}
        >
          {empty ? (
            <section aria-label="Welcome" className="mt-auto shrink-0 px-4 pb-3 text-center md:pb-6">
              {/* The wordmark is a mask filled with the text colour: the SVG's own fill is fixed dark and would vanish in dark mode. */}
              <span
                role="img"
                aria-label="Syke"
                className="mx-auto mb-2 block aspect-[392/217] w-20 bg-foreground [mask-image:url(/syke-logo.svg)] [mask-repeat:no-repeat] [mask-size:contain]"
              />
              <h1 className="text-title-subsection font-medium">Find your next event in Nigeria</h1>
            </section>
          ) : (
            <div aria-hidden="true" className="pointer-events-none! flex-1" />
          )}

          <div data-slot="composer-dock" className="relative z-60">
            {chatPlan.activePlan && (
              <div className="flex items-center gap-1 px-2 sm:px-3">
                <ChatPlanPill
                  plan={chatPlan.activePlan}
                  arrival={chatPlan.arrival}
                  onArrivalEnd={chatPlan.clearArrival}
                  destinations={destinations}
                  onRemove={() => { if (chatPlan.activePlan) removePlan(chatPlan.activePlan) }}
                  onInvitedChange={(invited) => { if (chatPlan.activePlan) updateInvites(chatPlan.activePlan, invited) }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-haspopup="dialog"
                  className="px-2 text-muted-foreground"
                  onClick={(click) => chatPlan.openPicker(null, click.currentTarget)}
                >
                  Change plan
                </Button>
              </div>
            )}
            <span aria-live="polite" aria-atomic="true" className="sr-only">{chatPlan.announcement}</span>
            <Composer onSend={sendFromComposer} busy={busy} onStop={stop} placeholder="Ask Syke about events" />
          </div>

          {empty && (
            <section aria-label="Suggestions" className="mb-auto w-full shrink-0 px-2 pt-2 pb-6 sm:px-3 md:pt-3">
              <PromptSuggestions prompts={starterPrompts} onSelect={send} />
            </section>
          )}
        </main>
      </Tabs.Panel>
      {PLANS_ENABLED && <Tabs.Panel
        value="plans"
        keepMounted
        className="absolute inset-x-0 bottom-0 top-[calc(max(0.75rem,env(safe-area-inset-top,0px))+3.75rem)] overflow-y-auto outline-none [scrollbar-color:var(--color-g50)_transparent] [scrollbar-width:none] sm:[scrollbar-width:thin] motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-out motion-safe:data-starting-style:translate-x-full motion-safe:data-ending-style:translate-x-full"
      >
        <PlansView
          plans={personalPlans}
          discover={discover}
          destinations={destinations}
          onSavePlan={savePlan}
          onRemovePlan={removePlan}
          joinable={joinable}
          onJoinPlan={(plan) => savePlan({ ...plan, joinCode: undefined })}
          onNewCode={(plan) => setCodes((previous) => ({ ...previous, [plan.id]: generateJoinCode() }))}
          onInvitedChange={updateInvites}
          onCreatePlan={savePlan}
        />
      </Tabs.Panel>}
      {PLANS_ENABLED && (
        <EventPlanPicker
          event={chatPlan.event}
          open={chatPlan.pickerOpen}
          activePlanId={chatPlan.activePlan?.id}
          destinations={destinations}
          opener={chatPlan.opener}
          onClose={() => chatPlan.setPickerOpen(false)}
          onSelect={(plan, event, animate) => chatPlan.selectPlan(plan, event, animate && !reducedMotion)}
        />
      )}
      <HomeMenu
        chats={history}
        activeChatId={active.id}
        onNewChat={() => { newChat(); setView("syke") }}
        onSelectChat={(id) => { select(id); setView("syke") }}
      />
    </Tabs.Root>
  )
}
