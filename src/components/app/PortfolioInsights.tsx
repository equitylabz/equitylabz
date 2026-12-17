import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Pie,
  PieChart,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useDemo } from "./DemoProvider";
import { allocation, aestDate, equityHistory, pulseStreak } from "@/lib/foundation";
import { diversificationHealth } from "@/lib/classroom-learning";
import { money } from "@/lib/demo-market";
import { totalValue } from "@/lib/demo-engine";
import { ChartNoAxesCombined, PieChart as PieIcon } from "lucide-react";
const FILLS = ["var(--tone-teal)", "var(--tone-sky)", "var(--tone-amber)", "var(--tone-violet)"];
export function PortfolioInsights() {
  const { state } = useDemo();
  const [range, setRange] = useState("ALL");
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(aestDate(new Date()));
  }, []);
  const history = equityHistory(state);
  const count = range === "1D" ? 2 : range === "1W" ? 6 : range === "1M" ? 23 : history.length;
  const visible = history.slice(-count);
  const last = history.at(-1);
  const slices = allocation(state);
  const streak = today ? pulseStreak(state.pulseDays ?? [], today) : 0;
  return (
    <section className="space-y-5 border-y py-5">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ["Total virtual equity", money(totalValue(state)), "$10,000 AUD starting balance"],
          [
            "Return vs sample benchmark",
            `${(last?.portfolioReturn ?? 0).toFixed(2)}% / ${(last?.benchmarkReturn ?? 0).toFixed(2)}%`,
            "Portfolio / fictional ASX 200 scenario",
          ],
          [
            "Diversification health",
            `${diversificationHealth(state)}/100`,
            "Core, concentration and invested share",
          ],
          [
            "Daily pulse streak",
            `${streak} ${streak === 1 ? "day" : "days"}`,
            "Only briefings you mark as read",
          ],
        ].map(([label, value, detail]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-2 break-words text-xl font-bold text-foreground">{value}</dd>
            <p className="mt-1 text-[11px] text-muted-foreground">{detail}</p>
          </div>
        ))}
      </dl>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-bold">
              <ChartNoAxesCombined className="size-5 text-tone-teal" />
              Portfolio equity curve
            </h2>
            <div className="flex gap-1" role="group" aria-label="Equity timeframe">
              {["1D", "1W", "1M", "ALL"].map((r) => (
                <Button
                  key={r}
                  variant={r === range ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={range === r}
                  onClick={() => setRange(r)}
                >
                  {r}
                </Button>
              ))}
            </div>
          </div>
          <div
            className="mt-3 h-60 w-full"
            role="img"
            aria-label="Portfolio equity and fictional ASX 200 benchmark by simulated close"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visible} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tickFormatter={(v) => `Close ${v}`}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                />
                <YAxis
                  width={58}
                  domain={["auto", "auto"]}
                  tickFormatter={(v) => `$${Math.round(Number(v)).toLocaleString()}`}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                />
                <Tooltip
                  formatter={(v: number) => money(v)}
                  labelFormatter={(v) => `Simulated close ${v}`}
                  contentStyle={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                    borderRadius: 6,
                  }}
                />
                <Line
                  type="linear"
                  name="Your virtual portfolio"
                  dataKey="equity"
                  stroke="var(--tone-teal)"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
                <Line
                  type="linear"
                  name="Fictional ASX 200 scenario"
                  dataKey="benchmark"
                  stroke="var(--tone-amber)"
                  strokeDasharray="5 4"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <span className="text-tone-teal">━ Your portfolio</span>
            <span className="text-tone-amber">┄ Sample benchmark</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Executed fills only · {state.day + 1} simulated closes · benchmark is fictional, not
            observed S&P/ASX 200 data. Excludes fees and dividends; timeframes do not invent extra
            history.
          </p>
        </div>
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-bold">
            <PieIcon className="size-5 text-tone-sky" />
            Core–satellite allocation
          </h2>
          <div className="relative h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                  isAnimationActive={false}
                >
                  {slices.map((s, i) => (
                    <Cell key={s.name} fill={FILLS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => money(v)}
                  contentStyle={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                    color: "var(--foreground)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <PieIcon className="size-5 text-muted-foreground" />
              <span className="mt-1 text-xs font-semibold">Virtual AUD</span>
            </div>
          </div>
          <dl className="space-y-2">
            {slices.map((s, i) => (
              <div key={s.name} className="flex items-center justify-between gap-3 text-xs">
                <dt
                  className={
                    i === 0 ? "text-tone-teal" : i === 1 ? "text-tone-sky" : i === 2 ? "text-tone-amber" : "text-tone-violet"
                  }
                >
                  {s.name}
                </dt>
                <dd className="font-semibold">
                  {s.percent.toFixed(2)}% · {money(s.value)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            Core target ≥40% · company cap 20% each. Cash is uninvested. Diversification does not
            eliminate risk.
          </p>
        </div>
      </div>
    </section>
  );
}
