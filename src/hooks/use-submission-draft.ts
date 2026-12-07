"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { SubmissionFormat, SubmissionItem } from "@/lib/schemas"
import {
  fieldsFromLink,
  fieldsFromText,
  isEventLink,
  parseCsvEvent,
  parseJsonEvent,
  type SubmissionChoices,
} from "@/lib/submission"

type Errors = Partial<Record<SubmissionFormat, string>>

/**
 * Everything a person has added for one event, across formats, plus their picks where sources disagree.
 * Files are read in the browser: CSV and JSON for their details, images only for a preview (we can't
 * read a poster here, so its details arrive after submitting). Preview addresses are released on remove.
 */
export function useSubmissionDraft() {
  const [items, setItems] = useState<SubmissionItem[]>([])
  const [choices, setChoices] = useState<SubmissionChoices>({})
  const [errors, setErrors] = useState<Errors>({})
  const nextId = useRef(0)
  const latest = useRef(items)
  useEffect(() => {
    latest.current = items
  }, [items])
  useEffect(() => () => latest.current.forEach((item) => item.previewUrl && URL.revokeObjectURL(item.previewUrl)), [])

  const setError = (format: SubmissionFormat, message: string | undefined) =>
    setErrors((prev) => ({ ...prev, [format]: message }))

  const add = useCallback((item: Omit<SubmissionItem, "id">) => {
    const id = `item-${nextId.current++}`
    setItems((prev) => [...prev, { ...item, id }])
    setError(item.format, undefined)
  }, [])

  const addFiles = useCallback(
    async (format: "image" | "csv" | "json", files: readonly File[]) => {
      for (const file of files) {
        if (format === "image") {
          if (file.type.startsWith("image/")) add({ format, name: file.name, fields: {}, previewUrl: URL.createObjectURL(file) })
          else setError(format, `${file.name} isn't an image.`)
          continue
        }
        const fields = (format === "csv" ? parseCsvEvent : parseJsonEvent)(await file.text())
        if (fields) add({ format, name: file.name, fields })
        else setError(format, `Couldn't find event details in ${file.name}.`)
      }
    },
    [add],
  )

  const addText = useCallback((text: string) => {
    if (text.trim()) add({ format: "text", name: text.trim(), fields: fieldsFromText(text) })
  }, [add])

  const addLink = useCallback((link: string) => {
    if (isEventLink(link)) add({ format: "url", name: link.trim(), fields: fieldsFromLink(link) })
  }, [add])

  const remove = useCallback((id: string) => {
    const gone = latest.current.find((item) => item.id === id)
    if (gone?.previewUrl) URL.revokeObjectURL(gone.previewUrl)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const choose = useCallback((field: keyof SubmissionChoices, value: string) => setChoices((prev) => ({ ...prev, [field]: value })), [])

  const reset = useCallback(() => {
    latest.current.forEach((item) => item.previewUrl && URL.revokeObjectURL(item.previewUrl))
    setItems([])
    setChoices({})
    setErrors({})
  }, [])

  return { items, choices, errors, addFiles, addText, addLink, remove, choose, reset }
}
