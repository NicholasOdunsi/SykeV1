"use client"

import { useState } from "react"
import { MessageParts } from "@/components/chat/message-parts"
import type { PlanSummary } from "@/lib/schemas"

/** Shows the chat Plan card with working save and view actions. */
export function ChatPlanDemo({ plan, initiallySaved = false }: { plan: PlanSummary; initiallySaved?: boolean }) {
  const [saved, setSaved] = useState(initiallySaved)

  return (
    <div className="w-full max-w-chat-result">
      <MessageParts
        parts={[{ type: "plan", plan }]}
        savedPlanIds={new Set(saved ? [plan.id] : [])}
        onSavePlan={() => setSaved(true)}
      />
    </div>
  )
}
