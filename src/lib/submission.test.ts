import { describe, expect, it } from "vitest"
import type { SubmissionItem } from "@/lib/schemas"
import { isEventLink, mergeSubmission, parseCsv, parseCsvEvent, parseJsonEvent } from "./submission"

const item = (format: SubmissionItem["format"], fields: SubmissionItem["fields"], id = format): SubmissionItem => ({ id, format, name: id, fields })

describe("parseJsonEvent", () => {
  it("reads known keys in any casing and joins arrays", () => {
    expect(parseJsonEvent('{"Name":"Eko Groove","ticket_url":"https://dottix.com/e","lineup":["Asake","Tems"],"price":20000}')).toEqual({
      title: "Eko Groove",
      ticketLink: "https://dottix.com/e",
      lineup: "Asake, Tems",
      price: "20000",
    })
  })
  it.each([["not json"], ["[1,2]"], ['{"colour":"red"}'], ['"text"']])("returns null for %s", (source) => {
    expect(parseJsonEvent(source)).toBeNull()
  })
})

describe("parseCsv", () => {
  it("handles quotes, doubled quotes, commas and CRLF", () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\r\n')).toEqual([["a", "b"], ["x, y", 'say "hi"']])
  })
})

describe("parseCsvEvent", () => {
  it("maps the header to the first data row", () => {
    expect(parseCsvEvent("Title,Venue,Time\nEko Groove,Landmark Beach,4pm\nOther,Elsewhere,9pm")).toEqual({
      title: "Eko Groove",
      venue: "Landmark Beach",
      time: "4pm",
    })
  })
  it("returns null with no data row or no known column", () => {
    expect(parseCsvEvent("Title,Venue")).toBeNull()
    expect(parseCsvEvent("foo,bar\n1,2")).toBeNull()
  })
})

describe("isEventLink", () => {
  it.each([["https://dottix.com/eko", true], ["http://a.co", true], ["dottix.com/eko", false], ["https://", false], ["https://nodot", false]])("%s → %s", (value, ok) => {
    expect(isEventLink(value)).toBe(ok)
  })
})

describe("mergeSubmission", () => {
  const field = (merged: ReturnType<typeof mergeSubmission>, key: string) => merged.find((f) => f.key === key)!

  it("leaves every detail empty with no items", () => {
    expect(mergeSubmission([], {}).every((f) => f.picked === undefined && !f.conflict)).toBe(true)
  })

  it("merges matching values ignoring case and lists every source", () => {
    const merged = mergeSubmission([item("csv", { title: "Eko Groove" }), item("json", { title: "eko groove" })], {})
    expect(field(merged, "title")).toMatchObject({ picked: "Eko Groove", conflict: false, values: [{ from: ["csv", "json"] }] })
  })

  it("holds a conflict until one value is chosen", () => {
    const items = [item("csv", { price: "From ₦20,000" }), item("url", { price: "From ₦25,000" })]
    expect(field(mergeSubmission(items, {}), "price")).toMatchObject({ conflict: true, picked: undefined })
    expect(field(mergeSubmission(items, { price: "From ₦25,000" }), "price")).toMatchObject({ conflict: false, picked: "From ₦25,000" })
  })

  it("ignores a choice whose source was removed, and a lone value needs no choice", () => {
    const items = [item("csv", { price: "A" })]
    expect(field(mergeSubmission(items, { price: "B" }), "price")).toMatchObject({ conflict: false, picked: "A" })
  })
})
