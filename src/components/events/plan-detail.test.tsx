import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { discoverPlanExamples, planExamples } from "@/lib/mocks/plans"
import { PlanCard } from "./plan-card"

vi.mock("@/lib/plan-share-image", () => ({
  renderPlanShareImage: vi.fn(async (_plan, _events, page: number) =>
    new File(["poster"], `itinerary-${page + 1}.png`, { type: "image/png" })),
}))

async function open(name: string) {
  await userEvent.click(screen.getByRole("button", { name: `Open ${name}` }))
  return screen.findByRole("heading", { name })
}

describe("an opened plan", () => {
  it("lists the events by date, and says when there are none", async () => {
    const { unmount } = render(<PlanCard plan={planExamples[0]} />)
    await open(planExamples[0].name)
    const timeline = within(screen.getByRole("list", { name: "Events by date" }))
    expect(timeline.getByText("DJ Tunez & Friends: Christmas Eve Special")).toBeVisible()
    expect(timeline.getByRole("img", { name: "Added by kunle@example.com" })).toBeVisible()
    unmount()
    render(<PlanCard plan={{ ...planExamples[2], events: [], eventCount: 0, name: "Empty" }} />)
    await open("Empty")
    expect(screen.getByText("No events yet.")).toBeInTheDocument()
  })

  it("lets you remix someone else's plan, and offers no remove or invite on it", async () => {
    const onRemix = vi.fn()
    const plan = discoverPlanExamples[0]
    render(<PlanCard plan={plan} variant="frame" onRemix={onRemix} />)
    await open(plan.name)
    expect(screen.queryByRole("button", { name: "Remove plan" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Add collaborators" })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Remix plan" }))
    const name = await screen.findByRole("textbox", { name: "Plan name" })
    expect(name).toHaveValue(plan.name)
    await userEvent.clear(name)
    await userEvent.type(name, "My take")
    await userEvent.click(screen.getByRole("button", { name: "Create plan" }))
    expect(onRemix).toHaveBeenCalledOnce()
    expect(onRemix.mock.calls[0][0]).toMatchObject({ name: "My take", eventCount: plan.eventCount, events: plan.events })
  })

  it("previews both ticket posters and downloads the active one", async () => {
    const user = userEvent.setup()
    const plan = planExamples[0]
    const first = { ...plan.events[0], date: "2026-12-01", title: "First event" }
    const last = { ...first, date: "2026-12-31", title: "Last event" }
    const events = [last, ...plan.events, first]
    const createUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:poster")
    const revokeUrl = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {})
    try {
      render(<PlanCard plan={{ ...plan, events, eventCount: events.length }} onRemove={vi.fn()} />)
      await open(plan.name)
      await user.click(screen.getByRole("button", { name: "Share plan" }))
      const share = within(await screen.findByRole("dialog", { name: "Share plan" }))
      expect(await share.findByRole("img", { name: /First event/ })).toBeVisible()
      expect(share.getByText("1 of 2")).toBeVisible()
      await user.click(share.getByRole("button", { name: "Next poster" }))
      expect(share.getByRole("img", { name: /Last event/ })).toBeVisible()
      expect(share.getByRole("link", { name: "Download this image" })).toHaveAttribute("download", "itinerary-2.png")
      await user.click(share.getByRole("button", { name: "Close share" }))
      expect(revokeUrl).toHaveBeenCalledTimes(2)
    } finally {
      createUrl.mockRestore()
      revokeUrl.mockRestore()
    }
  })

  it("links to tickets and adds an event to another plan with its date", async () => {
    const onSavedChange = vi.fn()
    const [dettyDecember, lagosWeekend] = planExamples
    const event = dettyDecember.events.find(({ title }) => title.startsWith("DJ Tunez"))
    if (!event) throw new Error("Missing DJ Tunez fixture")

    render(
      <PlanCard
        plan={dettyDecember}
        destinations={{ plans: [dettyDecember, lagosWeekend], onSavedChange, onCreate: vi.fn() }}
      />,
    )
    await open(dettyDecember.name)
    expect(screen.getByRole("link", { name: `Buy ticket: ${event.title}` })).toHaveAttribute("href", event.ticketHref)

    screen.getByRole("button", { name: `Add to plan: ${event.title}` }).focus()
    await userEvent.keyboard("{Enter}")
    expect(await screen.findByRole("menuitem", { name: `${dettyDecember.name}, already added` })).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(screen.getByRole("menuitem", { name: lagosWeekend.name }))
    expect(onSavedChange).toHaveBeenCalledWith(lagosWeekend, event, true)
  })

  it("uses the filled heart to remove an event from the opened saved plan", async () => {
    const onSavedChange = vi.fn()
    const plan = planExamples[0]
    render(
      <PlanCard
        plan={plan}
        onRemove={vi.fn()}
        destinations={{ plans: [plan], onSavedChange, onCreate: vi.fn() }}
      />,
    )
    await open(plan.name)

    const remove = screen.getByRole("button", { name: "Remove House Arrest from this plan" })
    expect(remove).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(remove)
    expect(onSavedChange).toHaveBeenCalledWith(plan, expect.objectContaining({ title: "House Arrest" }), false)
    expect(screen.getByRole("status")).toHaveTextContent("Removed House Arrest")
  })

  it("shows the join code in the invite sheet of your own plan, and can replace it", async () => {
    const onNewCode = vi.fn()
    render(<PlanCard plan={planExamples[0]} onRemove={vi.fn()} onInvitedChange={vi.fn()} onNewCode={onNewCode} />)
    await open(planExamples[0].name)
    await userEvent.click(screen.getByRole("button", { name: "Add collaborators" }))
    expect(await screen.findByText("K7MQ 4XWD")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Make a new code" }))
    expect(onNewCode).toHaveBeenCalledOnce()
  })

  it("lets you add collaborators to your own plan, and remove it only after confirming", async () => {
    const onRemove = vi.fn()
    const onInvitedChange = vi.fn()
    render(<PlanCard plan={planExamples[0]} onRemove={onRemove} onInvitedChange={onInvitedChange} />)
    await open(planExamples[0].name)

    await userEvent.click(screen.getByRole("button", { name: "Add collaborators" }))
    expect(await screen.findByText("zainab@example.com")).toBeVisible()
    await userEvent.type(await screen.findByRole("textbox", { name: "Email address" }), "chidi@example.com{Enter}")
    expect(onInvitedChange).toHaveBeenLastCalledWith([...(planExamples[0].collaborators ?? []), { email: "chidi@example.com" }])
    await userEvent.click(screen.getByRole("button", { name: "Done" }))

    screen.getByRole("button", { name: "More options" }).focus()
    await userEvent.keyboard("{Enter}")
    await userEvent.click(await screen.findByRole("menuitem", { name: "Remove plan" }))
    expect(onRemove).not.toHaveBeenCalled()
    await userEvent.click(await screen.findByRole("button", { name: "Cancel" }))
    expect(onRemove).not.toHaveBeenCalled()
    screen.getByRole("button", { name: "More options" }).focus()
    await userEvent.keyboard("{Enter}")
    await userEvent.click(await screen.findByRole("menuitem", { name: "Remove plan" }))
    await userEvent.click(await screen.findByRole("button", { name: "Remove plan" }))
    expect(onRemove).toHaveBeenCalledOnce()
  })
})
