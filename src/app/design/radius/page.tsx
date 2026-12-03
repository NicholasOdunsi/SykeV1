import type { Metadata } from "next"
import { PageHeader } from "@/components/design/page-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Radius" }

export default function RadiusPage() {
  return (
    <>
      <PageHeader title="Radius">
        One corner radius: <b className="font-semibold text-g900">12px</b>. Buttons, sheets and images
        all use it. Use <code className="font-mono">rounded-lg</code> or any other step, since every step resolves
        to the same 12px.
      </PageHeader>

      <section>
        <h2 className="text-title-subsection">Where it applies</h2>
        <div className="mt-5 grid gap-6 rounded-3xl border border-g30 bg-g10 p-6 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="text-title-group text-g200">Button</div>
            <div className="flex flex-wrap gap-3">
              <Button>Get tickets</Button>
              <Button variant="outline">Compare</Button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-title-group text-g200">Image</div>
            <div className="h-24 rounded-lg bg-gradient-to-br from-g900 to-g300" />
          </div>
          <div className="space-y-2">
            <div className="text-title-group text-g200">The token</div>
            <code className="block font-mono text-body text-g500">--radius: 12px</code>
            <code className="block font-mono text-body text-g500">rounded-sm … rounded-4xl → 12px</code>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-title-subsection">Exceptions</h2>
        <p className="mt-2 max-w-2xl text-body-lg text-g200">
          Fully round shapes keep <code className="font-mono">rounded-full</code>: avatars, the AI avatar bubble,
          filter chips and dots. Everything with corners uses 12px, except a card inside a card, which uses <code className="font-mono">rounded-inner</code> (8px).
        </p>
        <div className="mt-5 flex items-center gap-4 rounded-3xl border border-g30 bg-g10 p-6">
          <span className="size-12 rounded-full bg-g900" />
          <span className="h-8 w-24 rounded-full border border-g40 bg-g0" />
        </div>
      </section>
    </>
  )
}
