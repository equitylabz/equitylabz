import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/equityed")({
  head: () => pageHead("EquityED", "The 10-module financial literacy micro-course."),
  component: EquityED,
});

function EquityED() {
  return (
    <div className="space-y-6">
      <PageHeader title="EquityED" intro="Ten modules, each with 3 concept cards, a 3-question Mastery Check and a mission you complete in the simulator." />
      <ol className="relative space-y-3 border-l-2 border-border pl-6">
        {MODULES.map((m) => (
          <li key={m.n} className="relative">
            <span className={`absolute -left-[37px] top-4 flex size-6 items-center justify-center rounded-full text-xs font-bold ${m.n === 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {m.n}
            </span>
            <Panel className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">{m.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">Mission: {m.mission}</p>
              </div>
              {m.n === 1 ? (
                <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold-foreground">Content coming</span>
              ) : (
                <Lock className="size-4 text-muted-foreground" aria-label="Locked" />
              )}
            </Panel>
          </li>
        ))}
      </ol>
    </div>
  );
}
