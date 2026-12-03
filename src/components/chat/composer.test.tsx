import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { Composer } from "./composer"

const field = () => screen.getByRole("textbox", { name: "Message Syke" })
const send = () => screen.getByRole("button", { name: "Send" })

describe("Composer", () => {
  it("shows the placeholder and starts with send disabled", () => {
    render(<Composer onSend={() => {}} />)
    expect(field()).toHaveAttribute("placeholder", "Plan my weekend for me")
    expect(send()).toBeDisabled()
  })

  it("enables send once there is text", async () => {
    const user = userEvent.setup()
    render(<Composer onSend={() => {}} />)
    await user.type(field(), "free events in Abuja")
    expect(send()).toBeEnabled()
  })

  it("sends trimmed text with the button, then clears and keeps focus", async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<Composer onSend={onSend} />)
    await user.type(field(), "  plan my Saturday  ")
    await user.click(send())
    expect(onSend).toHaveBeenCalledExactlyOnceWith("plan my Saturday")
    expect(field()).toHaveValue("")
    expect(field()).toHaveFocus()
  })

  it("sends on Enter", async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<Composer onSend={onSend} />)
    await user.type(field(), "what's on tonight{Enter}")
    expect(onSend).toHaveBeenCalledExactlyOnceWith("what's on tonight")
  })

  it("adds a new line on Shift+Enter instead of sending", async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<Composer onSend={onSend} />)
    await user.type(field(), "line one{Shift>}{Enter}{/Shift}line two")
    expect(onSend).not.toHaveBeenCalled()
    expect(field()).toHaveValue("line one\nline two")
  })

  it("never sends empty or whitespace-only text", async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<Composer onSend={onSend} />)
    await user.type(field(), "   {Enter}")
    expect(onSend).not.toHaveBeenCalled()
  })

  it("does not send when Enter confirms an IME composition", async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    render(<Composer onSend={onSend} />)
    await user.type(field(), "konnichiwa")
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true })
    expect(onSend).not.toHaveBeenCalled()
  })

  it("turns send into Stop while busy, and Enter does not send", async () => {
    const user = userEvent.setup()
    const onSend = vi.fn()
    const onStop = vi.fn()
    render(<Composer onSend={onSend} onStop={onStop} busy />)
    await user.type(field(), "another question{Enter}")
    expect(onSend).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Stop" }))
    expect(onStop).toHaveBeenCalledOnce()
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument()
  })

  it("disables the field and send when disabled", () => {
    render(<Composer onSend={() => {}} disabled />)
    expect(field()).toBeDisabled()
    expect(send()).toBeDisabled()
  })

  it('has no compass orb: the field is the whole composer', () => {
    render(<Composer onSend={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Explore' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('is a flat field and send button with the standard corners and a 16px input', () => {
    render(<Composer onSend={() => {}} />)
    const pill = field().parentElement!
    expect(pill.className).toContain('bg-card')
    expect(pill.className).toContain('rounded-lg')
    expect(send().className).toContain('rounded-lg')
    expect(field().className).toContain('text-body-lg')
  })
})
