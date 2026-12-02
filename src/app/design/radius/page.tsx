import type { Metadata } from "next"
import { PageHeader } from "@/components/design/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export const metadata: Metadata = { title: "Radius" }

export default function RadiusPage() {
  return (
    <>
      <PageHeader title="Radius">
        One corner radius: <b className="font-semibold text-g900">4px</b>. Buttons, inputs, cards, sheets and images
        all use it. Use <code className="font-mono">rounded-lg</code> or any other step, since every step resolves
        to the same 4px.
      </PageHeader>

      <section>
        <h2 className="text-title-subsection">Where it applies</h2>
        <div className="mt-5 grid gap-6 rounded-3xl border border-g30 bg-g10 p-6 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="text-title-group text-g200">Card</div>
            <Card>
              <CardHeader>
                <CardTitle>Eko Night Market</CardTitle>
                <CardDescription>Fri 18 Dec · 6 PM · Victoria Island</CardDescription>
              </CardHeader>
            </Card>
          </div>
          <div className="space-y-2">
            <div className="text-title-group text-g200">Button and input</div>
            <div className="flex flex-wrap gap-3">
              <Button>Get tickets</Button>
              <Button variant="outline">Compare</Button>
            </div>
            <Input placeholder="Search events…" />
          </div>
          <div className="space-y-2">
            <div className="text-title-group text-g200">Image</div>
            <div className="h-24 rounded-lg bg-gradient-to-br from-g900 to-g300" />
          </div>
          <div className="space-y-2">
            <div className="text-title-group text-g200">The token</div>
            <code className="block font-mono text-body text-g500">--radius: 4px</code>
            <code className="block font-mono text-body text-g500">rounded-sm … rounded-4xl → 4px</code>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-title-subsection">Exceptions</h2>
        <p className="mt-2 max-w-2xl text-body-lg text-g200">
          Fully round shapes keep <code className="font-mono">rounded-full</code>: avatars, the AI avatar bubble,
          switches, filter chips and dots. Everything with corners uses 4px.
        </p>
        <div className="mt-5 flex items-center gap-4 rounded-3xl border border-g30 bg-g10 p-6">
          <span className="size-12 rounded-full bg-g900" />
          <span className="h-8 w-24 rounded-full border border-g40 bg-g0" />
          <span className="h-6 w-11 rounded-full bg-g900" />
        </div>
      </section>
    </>
  )
}
