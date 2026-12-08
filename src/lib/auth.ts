import { accountExample } from "@/lib/mocks/account"
import { AccountSchema, type Account } from "@/lib/schemas"

/**
 * Where signing in will happen. There are no accounts yet, so this hands back the demo account; wire the real
 * provider here and the sidebar won't change. The answer is parsed, as anything from a server will be.
 */
export async function logIn(): Promise<Account> {
  return AccountSchema.parse(accountExample)
}
