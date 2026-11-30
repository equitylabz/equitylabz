import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircleQuestion, BookOpen, LineChart } from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { SANDBOX_RULES } from "@/lib/sandbox-rules";
import { INSTRUMENTS, money } from "@/lib/demo-market";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("Get Started", "How to play, sandbox rules and today's market pulse."),
  component: GetStarted,
});

function GetStarted() {
  const account = useAccount();
  const today = { term: "Compounding", meaning: "Earning returns on past returns can build growth over time. Actual returns vary; losses and fees also compound.", question: "How do starting age, fees and uncertain returns change the effect of compounding over 40 years?" };
  return (
    <div className="space-y-6">
      <PageHeader title={`G'day, ${account.handle}`} intro="Here's how Equitylabz works. Learn a concept, try it in your practice portfolio, then look back at what happened." />

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: BookOpen, title: "1. Learn", body: "Work through the 10 Equitylabz modules, one idea at a time." },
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

      <section className="border-y py-5">
        <p className="text-xs font-semibold uppercase text-primary">Classroom Morning Market Pulse · Mon 30 Nov 2026</p>
        <p className="mt-1 text-xs text-muted-foreground">Illustrative end-of-day data · Sample prior session: Fri 27 Nov 2026 · Not verified market observations</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3"><div><p className="text-xs text-muted-foreground">S&P/ASX 200 close</p><p className="mt-1 text-2xl font-bold">8,763.8 <span className="text-sm text-primary">+0.86%</span></p></div><div><p className="text-xs text-muted-foreground">Leading sector</p><p className="mt-1 font-bold">Info Tech <span className="text-primary">+2.73%</span></p></div><div><p className="text-xs text-muted-foreground">Materials</p><p className="mt-1 font-bold text-primary">+1.45%</p></div></div>
        <p className="mt-4 text-sm"><strong>Sample macro narrative:</strong> Firm gold (US$3,593/oz) and Brent crude (US$96.12/barrel) prices coincided with gains in resource and energy sectors while AUD/USD was US$0.6637. These observations alone do not establish causation or forecast returns.</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="bg-gold-soft">
          <p className="text-xs font-semibold uppercase tracking-wide text-gold-foreground">Economic term of the day</p>
          <p className="mt-2 font-display text-xl font-bold text-foreground">{today.term}</p>
          <p className="mt-2 text-sm text-foreground">{today.meaning}</p>
        </Panel>
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">60-second class discussion</p>
          <p className="mt-2 text-lg font-semibold text-foreground">{today.question}</p>
          <p className="mt-3 text-xs text-muted-foreground">Compare a steady-return scenario with one containing losses. What assumptions matter most?</p>
        </Panel>
      </div>

      <section><h2 className="mb-3 text-xl font-bold">Today's ASX 100 & Core ETF Snapshot</h2><p className="mb-3 text-xs text-muted-foreground">Curated illustrative examples · Fri 27 Nov 2026 sample close</p><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-muted-foreground"><tr><th className="p-2">Code</th><th className="p-2">Business / fund</th><th className="p-2">Close</th><th className="p-2">Change</th></tr></thead><tbody>{INSTRUMENTS.filter((i) => ["BHP", "CBA", "CSL", "VAS", "NDQ"].includes(i.code)).map((i) => <tr key={i.code} className="border-b"><td className="p-2 font-semibold">{i.code}</td><td className="p-2 text-muted-foreground">{i.name}</td><td className="whitespace-nowrap p-2">{money(i.price)}</td><td className={`p-2 ${i.change >= 0 ? "text-primary" : "text-destructive"}`}>{i.change > 0 ? "+" : ""}{i.change.toFixed(2)}%</td></tr>)}</tbody></table></div></section>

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

      <Button asChild><Link to="/equityed">
        Start Module 1
      </Link></Button>
    </div>
  );
}
