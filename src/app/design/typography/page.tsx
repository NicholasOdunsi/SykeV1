import type { Metadata } from "next"
import { PageHeader } from "@/components/design/page-header"
import { TypeSection } from "@/components/design/type-section"

export const metadata: Metadata = { title: "Typography" }

export default function TypographyPage() {
  return (
    <>
      <PageHeader title="Typography">
        DM Sans, ten styles. Use them as <code className="font-mono">text-body</code>,{" "}
        <code className="font-mono">text-title-screen</code> and so on.
      </PageHeader>
      <TypeSection />
    </>
  )
}
