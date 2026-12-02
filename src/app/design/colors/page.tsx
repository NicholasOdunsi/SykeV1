import type { Metadata } from "next"
import { ColorSection } from "@/components/design/color-section"
import { PageHeader } from "@/components/design/page-header"

export const metadata: Metadata = { title: "Colors" }

export default function ColorsPage() {
  return (
    <>
      <PageHeader title="Colors">
        A grayscale palette, G0 to G900. Use it as <code className="font-mono">bg-g20</code>,{" "}
        <code className="font-mono">text-g500</code> or <code className="font-mono">border-g30</code>. Ratios are
        against black and white.
      </PageHeader>
      <ColorSection />
    </>
  )
}
