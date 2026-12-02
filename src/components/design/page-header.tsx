export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 border-b border-g30 pb-6">
      <h1 className="text-title-screen">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-body-lg text-g200">{children}</p>}
    </header>
  )
}
