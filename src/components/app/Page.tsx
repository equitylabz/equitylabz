import type { ReactNode } from "react";

export function PageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold text-foreground">{title}</h1>
      <p className="mt-1 max-w-2xl text-muted-foreground">{intro}</p>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border bg-card p-5 shadow-card ${className}`}>{children}</section>;
}

export function ComingNext({ items }: { items: string[] }) {
  return (
    <Panel className="border-dashed">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Being built next</p>
      <ul className="mt-3 space-y-2 text-sm text-foreground">
        {items.map((i) => (
          <li key={i} className="flex gap-2"><span className="text-gold">★</span>{i}</li>
        ))}
      </ul>
    </Panel>
  );
}
