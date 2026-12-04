/** No 0, O, 1 or I: a code gets read aloud and typed from a message, so look-alikes are left out. */
export const JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
export const JOIN_CODE_LENGTH = 8
export const JOIN_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{8}$/

/** A fresh code, drawn from the browser's secure random source (about 40 bits, so it can't be guessed). */
export function generateJoinCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(JOIN_CODE_LENGTH))
  return Array.from(bytes, (byte) => JOIN_CODE_ALPHABET[byte % JOIN_CODE_ALPHABET.length]).join("")
}

/** What was typed, as a code would be written: upper case, with spaces and dashes taken out. */
export function normalizeJoinCode(text: string) {
  return text.toUpperCase().replace(/[\s-]/g, "")
}

/**
 * Whether what was typed has the shape of a code. Eight letters can also be two short words, so this only
 * says a lookup is worth trying; the search field decides by whether a plan really has that code.
 */
export function looksLikeJoinCode(text: string) {
  return JOIN_CODE_PATTERN.test(normalizeJoinCode(text))
}

/** "K7MQ4XWD" as "K7MQ 4XWD", the way it's shown: two groups of four are easier to read and to say. */
export function formatJoinCode(code: string) {
  return `${code.slice(0, 4)} ${code.slice(4)}`
}

/** The plan a code opens, if any. */
export function findPlanByCode<T extends { joinCode?: string }>(text: string, plans: readonly T[]) {
  const code = normalizeJoinCode(text)
  return plans.find((plan) => plan.joinCode === code)
}
