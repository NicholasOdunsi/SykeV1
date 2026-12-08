import type { Account } from "@/lib/schemas"

/** The demo account `logIn` signs in until there is real sign-in. */
export const accountExample = {
  name: "odunsi",
  plan: "Free",
} satisfies Account

export const accountLongName = {
  name: "Oluwadamilare Adeyemi-Babatunde Okonkwo-Williams",
} satisfies Account
