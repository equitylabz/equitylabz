import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircleQuestion, BookOpen, LineChart } from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { pageHead } from "@/lib/head";
import { SANDBOX_RULES } from "@/lib/sandbox-rules";
import { INSTRUMENTS, money } from "@/lib/demo-market";
import { Button } from "@/components/ui/button";
import { MorningPulse } from "@/components/app/MorningPulse";
import { PageHeader, Panel } from "@/components/app/Page";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => pageHead("Get Started", "How to play, sandbox rules and today's market pulse."),
  component: GetStarted,
});

function GetStarted() {
  const account = useAccount();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`G'day, ${account.handle}`}
        intro="Here's how Equitylabz works. Learn a concept, try it in your practice portfolio, then look back at what happened."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: BookOpen,
            title: "1. Learn",
            body: "Work through the 10 Equitylabz modules, one idea at a time.",
          },
          {
            icon: LineChart,
            title: "2. Practise",
            body: "Use $10,000 of virtual money to try what you learned.",
          },
          {
            icon: MessageCircleQuestion,
            title: "3. Reflect",
            body: "Review your thesis after the market moves. Were you right, and why?",
          },
        ].map((s) => (
          <Panel key={s.title}>
            <s.icon className="size-6 text-primary" />
            <p className="mt-3 font-semibold text-foreground">{s.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
          </Panel>
        ))}
      </div>

      <MorningPulse />

      <section>
        <h2 className="mb-3 text-xl font-bold">Today's ASX 100 & Core ETF Snapshot</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Curated illustrative examples · Fri 27 Nov 2026 sample close
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-muted-foreground">
              <tr>
                <th className="p-2">Code</th>
                <th className="p-2">Business / fund</th>
                <th className="p-2">Close</th>
                <th className="p-2">Change</th>
              </tr>
            </thead>
            <tbody>
              {INSTRUMENTS.filter((i) => ["BHP", "CBA", "CSL", "VAS", "NDQ"].includes(i.code)).map(
                (i) => (
                  <tr key={i.code} className="border-b">
                    <td className="p-2 font-semibold">{i.code}</td>
                    <td className="p-2 text-muted-foreground">{i.name}</td>
                    <td className="whitespace-nowrap p-2">{money(i.price)}</td>
                    <td className={`p-2 ${i.change >= 0 ? "text-primary" : "text-destructive"}`}>
                      {i.change > 0 ? "+" : ""}
                      {i.change.toFixed(2)}%
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>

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

      <Button asChild>
        <Link to="/equityed">Start Module 1</Link>
      </Button>
    </div>
  );
}
