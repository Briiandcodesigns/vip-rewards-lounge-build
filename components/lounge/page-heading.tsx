export function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-3">
      <p className="text-xs uppercase tracking-[0.3em] text-gold">{eyebrow}</p>
      <h1 className="font-serif text-4xl leading-tight text-balance md:text-5xl">
        {title}
      </h1>
      {children ? (
        <div className="max-w-2xl leading-relaxed text-muted-foreground text-pretty">
          {children}
        </div>
      ) : null}
    </header>
  )
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm leading-relaxed text-muted-foreground">
      {children}
    </p>
  )
}
