import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { DemoState } from "@/lib/demo-engine";
import {
  money,
  PORTFOLIO_RANGES,
  portfolioHistory,
  portfolioMetrics,
  type FeedSource,
  type PortfolioFeed,
  type PortfolioRange,
} from "@/lib/portfolio";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function PortfolioChart({
  state,
  feed,
  source,
  observedHistory,
}: {
  state: DemoState;
  feed: PortfolioFeed;
  source: FeedSource;
  observedHistory?: { date: string; equity: number }[];
}) {
  const [range, setRange] = useState<PortfolioRange>("6m");
  const liveHistory = source === "sample" ? undefined : observedHistory ?? [{ date: feed.closeDate, equity: portfolioMetrics(state, feed).value }];
  const history = portfolioHistory(state, feed, range, liveHistory);
  const first = history[0]?.equity ?? 10000;
  const last = history.at(-1)?.equity ?? portfolioMetrics(state, feed).value;
  const gain = last - first;
  const gainPercent = first ? (gain / first) * 100 : 0;
  const period = PORTFOLIO_RANGES.find((item) => item.key === range)?.label ?? "6 months";
  return (
    <section
      className="surface-data rounded-2xl border p-4 shadow-card sm:p-6"
      aria-labelledby="portfolio-chart-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 id="portfolio-chart-title" className="text-lg font-bold">
              Stock portfolio
            </h2>
            <Badge variant="outline">{liveHistory ? "RECORDED CLOSES" : "SAMPLE HISTORY"}</Badge>
          </div>
          <p className="mt-4 font-mono text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{money(last)}</p>
          <p
            className={`mt-1 flex items-center gap-1 font-mono text-sm font-bold tabular-nums ${gain >= 0 ? "text-primary" : "text-destructive"}`}
          >
            {gain >= 0 ? (
              <ArrowUpRight className="size-4" />
            ) : (
              <ArrowDownRight className="size-4" />
            )}
            {gain >= 0 ? "+" : ""}
            {money(gain)} ({gainPercent >= 0 ? "+" : ""}
            {gainPercent.toFixed(2)}%){" "}
            <span className="font-normal text-muted-foreground">· {period}</span>
          </p>
        </div>
        <div
          className="flex max-w-full flex-wrap gap-1"
          role="group"
          aria-label="Portfolio chart period"
        >
          {PORTFOLIO_RANGES.map((item) => (
            <Button
              key={item.key}
              size="sm"
              variant={range === item.key ? "default" : "ghost"}
              aria-pressed={range === item.key}
              onClick={() => setRange(item.key)}
            >
              {item.key}
            </Button>
          ))}
        </div>
      </div>
      <div
        className="mt-4 h-64 w-full rounded-xl bg-tone-emerald-soft p-1"
        role="img"
        aria-label={`Portfolio value chart for ${period}: ${money(last)}, ${gain >= 0 ? "gain" : "loss"} ${money(Math.abs(gain))}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="portfolio-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) =>
                value.replace(/^[A-Za-z]{3}, /, "").replace(" 2026", "")
              }
              minTickGap={32}
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={["auto", "auto"]}
              width={64}
              tickFormatter={(value: number) => `$${Math.round(value).toLocaleString("en-AU")}`}
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value) => money(Number(value))}
              contentStyle={{
                background: "var(--card)",
                borderColor: "var(--border)",
                borderRadius: 10,
                color: "var(--foreground)",
              }}
            />
            <Area
              type="monotone"
              dataKey="equity"
              name="Virtual portfolio"
              stroke="var(--primary-deep)"
              strokeWidth={3}
              fill="url(#portfolio-area)"
              dot={false}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {liveHistory
          ? "Recorded account closing values, with the latest displayed close. History starts when recording began; earlier prices are not invented. Excludes fees and dividends."
          : "Executed fills only; pending and rejected orders do not change history. Sample history is illustrative, excludes fees and dividends, and is not an observed return series."}
      </p>
    </section>
  );
}
