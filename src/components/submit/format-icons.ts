import { BracketsCurly, FileCsv, Image, Link, TextAlignLeft } from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"
import type { SubmissionFormat } from "@/lib/schemas"

/** One icon per way of submitting, used on the tabs, the file rows and the "from" chips. */
export const FORMAT_ICONS: Record<SubmissionFormat, Icon> = {
  image: Image,
  text: TextAlignLeft,
  csv: FileCsv,
  url: Link,
  json: BracketsCurly,
}
