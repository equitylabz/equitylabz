import type { ReactNode } from "react";

export function PageHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mb-6 rounded-2xl bg-home-hero px-5 py-5 text-home-on-navy shadow-home-glow sm:px-7">
      <h1 className="text-3xl font-bold">{title}</h1>
      <span aria-hidden className="mt-2 block h-1 w-14 rounded-full bg-home-up shadow-home-glow" />
      <p className="mt-3 max-w-2xl text-home-on-navy-muted">{intro}</p>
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
