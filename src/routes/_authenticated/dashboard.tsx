import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircleQuestion, BookOpen, LineChart } from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { SANDBOX_RULES } from "@/lib/sandbox-rules";
import { termForDate } from "@/lib/economic-terms";
import { PageHeader, Panel } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("Get Started", "How to play, sandbox rules and today's market pulse."),
  component: GetStarted,
});

function GetStarted() {
  const account = useAccount();
  const today = termForDate(new Date());
  return (
    <div className="space-y-6">
      <PageHeader title={`G'day, ${account.handle}`} intro="Here's how EquityED works. Learn a concept, try it in your practice portfolio, then look back at what happened." />

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: BookOpen, title: "1. Learn", body: "Work through the 10 EquityED modules, one idea at a time." },
          { icon: LineChart, title: "2. Practise", body: "Use $10,000 of virtual money to try what you learned." },
          { icon: MessageCircleQuestion, title: "3. Reflect", body: "Review your thesis after the market moves. Were you right, and why?" },
        ].map((s) => (
          <Panel key={s.title}>
            <s.icon className="size-6 text-primary" />
            <p className="mt-3 font-semibold text-foreground">{s.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="bg-gold-soft">
          <p className="text-xs font-semibold uppercase tracking-wide text-gold-foreground">Economic term of the day</p>
          <p className="mt-2 font-display text-xl font-bold text-foreground">{today.term}</p>
          <p className="mt-2 text-sm text-foreground">{today.meaning}</p>
        </Panel>
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">60-second class discussion</p>
          <p className="mt-2 text-lg font-semibold text-foreground">{today.question}</p>
          <p className="mt-3 text-xs text-muted-foreground">Today's market pulse (ASX 200 close, leading sector, macro driver) appears here once end-of-day data is connected.</p>
        </Panel>
      </div>

      <div>
        <h2 className="mb-3 text-xl font-bold text-foreground">Sandbox rules</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SANDBOX_RULES.map((r) => (
            <Panel key={r.title} className="p-4">
              <p className="font-semibold text-foreground">{r.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
            </Panel>
          ))}
        </div>
      </div>

      <Link to="/equityed" className="inline-flex items-center rounded-xl bg-gradient-primary px-5 py-3 font-semibold text-primary-foreground shadow-card">
        Start Module 1
      </Link>
    </div>
  );
}
