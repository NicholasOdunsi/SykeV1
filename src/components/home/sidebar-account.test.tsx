import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { accountExample, accountLongName } from "@/lib/mocks/account"
import { SidebarAccount } from "./sidebar-account"

describe("SidebarAccount", () => {
  it("offers Log in when nobody is signed in", async () => {
    const onLogIn = vi.fn()
    render(<SidebarAccount account={null} busy={false} onLogIn={onLogIn} onLogOut={() => {}} />)
    await userEvent.click(screen.getByRole("button", { name: "Log in" }))
    expect(onLogIn).toHaveBeenCalledTimes(1)
  })

  it("can't be pressed twice while signing in", () => {
    render(<SidebarAccount account={null} busy onLogIn={() => {}} onLogOut={() => {}} />)
    expect(screen.getByRole("button", { name: "Log in" })).toBeDisabled()
  })

  it("shows the name and plan once signed in, and logs out from its menu", async () => {
    const onLogOut = vi.fn()
    render(<SidebarAccount account={accountExample} busy={false} onLogIn={() => {}} onLogOut={onLogOut} />)
    const row = screen.getByRole("button", { name: "Account: odunsi" })
    expect(row).toHaveTextContent("odunsiFree")
    expect(screen.queryByRole("button", { name: "Log in" })).not.toBeInTheDocument()
    await userEvent.click(row)
    await userEvent.click(await screen.findByRole("menuitem", { name: "Log out" }))
    expect(onLogOut).toHaveBeenCalledTimes(1)
  })

  it("leaves the plan line out when there isn't one", () => {
    render(<SidebarAccount account={accountLongName} busy={false} onLogIn={() => {}} onLogOut={() => {}} />)
    expect(screen.getByRole("button", { name: `Account: ${accountLongName.name}` })).toHaveTextContent(accountLongName.name)
  })
})
