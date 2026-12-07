import type { SubmissionField, SubmissionFields, SubmissionFormat, SubmissionItem } from "@/lib/schemas"

/** The details shown for every submission, in the order people read them. */
export const SUBMISSION_FIELDS: readonly { key: SubmissionField; label: string }[] = [
  { key: "title", label: "Title" },
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "venue", label: "Venue" },
  { key: "price", label: "Price" },
  { key: "ticketLink", label: "Ticket link" },
  { key: "lineup", label: "Lineup" },
  { key: "details", label: "Details" },
]

/** Tab order, and what each source is called on a detail's "from" chip. */
export const SUBMISSION_FORMATS: readonly { key: SubmissionFormat; label: string; source: string }[] = [
  { key: "image", label: "Images", source: "Poster" },
  { key: "text", label: "Text", source: "Text" },
  { key: "csv", label: "CSV", source: "CSV row" },
  { key: "url", label: "Link", source: "Link" },
  { key: "json", label: "JSON", source: "JSON" },
]

/** Column names and JSON keys we recognise for each detail, compared without case, spaces or punctuation. */
const ALIASES: Record<SubmissionField, readonly string[]> = {
  title: ["title", "name", "eventname", "event"],
  date: ["date", "day", "eventdate"],
  time: ["time", "starttime", "start", "doors"],
  venue: ["venue", "location", "place", "address"],
  price: ["price", "tickets", "ticketprice", "cost"],
  ticketLink: ["ticketlink", "ticketurl", "link", "url", "buy"],
  lineup: ["lineup", "artists", "performers", "acts"],
  details: ["details", "description", "about", "notes", "info"],
}

const squash = (key: string) => key.toLowerCase().replace(/[^a-z0-9]/g, "")

function toText(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim() || undefined
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  if (Array.isArray(value)) {
    const parts = value.map(toText).filter((part): part is string => part !== undefined)
    return parts.length > 0 ? parts.join(", ") : undefined
  }
  return undefined
}

/** Reads the details we know from a record, taking the first matching name for each. */
function pickFields(record: Record<string, unknown>): SubmissionFields {
  const byName = new Map(Object.entries(record).map(([key, value]) => [squash(key), value]))
  const fields: SubmissionFields = {}
  for (const { key } of SUBMISSION_FIELDS) {
    for (const alias of ALIASES[key]) {
      const text = toText(byName.get(alias))
      if (text !== undefined) {
        fields[key] = text
        break
      }
    }
  }
  return fields
}

/** The details in one JSON event object, or null when it isn't valid JSON, isn't an object, or has no known detail. */
export function parseJsonEvent(source: string): SubmissionFields | null {
  let data: unknown
  try {
    data = JSON.parse(source)
  } catch {
    return null
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null
  const fields = pickFields(data as Record<string, unknown>)
  return Object.keys(fields).length > 0 ? fields : null
}

/** Splits CSV into rows of cells. Handles quoted cells, doubled quotes and CRLF. */
export function parseCsv(source: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < source.length; i++) {
    const char = source[i]
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') quoted = false
      else cell += char
    } else if (char === '"') quoted = true
    else if (char === ",") {
      row.push(cell)
      cell = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else cell += char
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((cells) => cells.some((c) => c.trim() !== ""))
}

/** The details in the first data row of a CSV with a header, or null when no column is recognised. */
export function parseCsvEvent(source: string): SubmissionFields | null {
  const [header, first] = parseCsv(source)
  if (!header || !first) return null
  const record: Record<string, unknown> = {}
  header.forEach((name, i) => {
    record[name] = first[i]
  })
  const fields = pickFields(record)
  return Object.keys(fields).length > 0 ? fields : null
}

/** Whether a string is a web link we can read: http or https with a dotted host. */
export function isEventLink(value: string): boolean {
  return /^https?:\/\/[^\s/]+\.[^\s/]+\S*$/i.test(value.trim())
}

/** Details we can honestly read from pasted text and from a link, without guessing. */
export const fieldsFromText = (text: string): SubmissionFields => ({ details: text.trim() })
export const fieldsFromLink = (link: string): SubmissionFields => ({ ticketLink: link.trim() })

export type SubmissionChoices = Partial<Record<SubmissionField, string>>

export type MergedValue = { value: string; from: SubmissionFormat[] }
export type MergedField = {
  key: SubmissionField
  label: string
  values: MergedValue[]
  /** The value that will be submitted: the only one, or the one chosen. Undefined while empty or in conflict. */
  picked: string | undefined
  conflict: boolean
}

/**
 * Combines every item's details into one event. Matching values (ignoring case) count as agreeing; a
 * detail with different values stays in conflict until the person picks one. A choice that no longer
 * matches any value (its source was removed) is ignored, so the conflict comes back.
 */
export function mergeSubmission(items: readonly SubmissionItem[], choices: SubmissionChoices): MergedField[] {
  return SUBMISSION_FIELDS.map(({ key, label }) => {
    const values: MergedValue[] = []
    for (const item of items) {
      const value = item.fields[key]
      if (value === undefined) continue
      const found = values.find((v) => v.value.toLowerCase() === value.toLowerCase())
      if (found) {
        if (!found.from.includes(item.format)) found.from.push(item.format)
      } else values.push({ value, from: [item.format] })
    }
    const choice = choices[key]
    const chosen = choice === undefined ? undefined : values.find((v) => v.value === choice)
    const picked = values.length === 1 ? values[0].value : chosen?.value
    return { key, label, values, picked, conflict: values.length > 1 && picked === undefined }
  })
}
