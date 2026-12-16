import { useId, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, CircleDot } from "lucide-react";
import type { DemoState } from "@/lib/demo-engine";
import type { DailyMarketBar } from "@/lib/radar-history";
import {
  money,
  observedPortfolioHistory,
  PORTFOLIO_RANGES,
  portfolioHistory,
  portfolioMetrics,
  type FeedSource,
  type ObservedPortfolioPoint,
  type PortfolioFeed,
  type PortfolioRange,
} from "@/lib/portfolio";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PortfolioSectionHeader } from "./PortfolioSectionHeader";

const STARTING_CASH = 10000;

function axisDate(point: ObservedPortfolioPoint | undefined, fallback: string) {
  return (point?.date ?? fallback)
    .replace(/^[A-Za-z]{3},?\s+/, "")
    .replace(/\s+\d{4}$/, "");
}

function compactMoney(value: number) {
  const thousands = value / 1000;
  return `$${thousands.toFixed(Number.isInteger(thousands) ? 0 : 1)}k`;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: readonly { payload?: ObservedPortfolioPoint }[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  const change = point.equity - STARTING_CASH;
  const basis = point.basis === "recorded"
    ? "Recorded account close"
    : point.basis === "current"
      ? "Latest displayed close"
      : point.basis === "fills"
        ? "Execution-price valuation"
        : "Dated market closes";
  return (
    <div className="max-w-72 rounded-xl border bg-popover p-3 text-popover-foreground shadow-card">
      <p className="text-xs font-semibold text-muted-foreground">{point.date}</p>
      <div className="mt-2 flex items-baseline justify-between gap-5">
        <span className="text-xs">Portfolio value</span>
        <span className="font-mono text-sm font-bold tabular-nums">{money(point.equity)}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-5">
        <span className="text-xs">Since $10,000</span>
        <span className={`font-mono text-xs font-bold tabular-nums ${change >= 0 ? "text-primary" : "text-destructive"}`}>
          {change >= 0 ? "+" : ""}{money(change)}
        </span>
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">{basis}</p>
      {point.fills.length ? (
        <div className="mt-3 border-t pt-2">
          <p className="text-xs font-bold">{point.fills.length} filled {point.fills.length === 1 ? "order" : "orders"}</p>
          <ul className="mt-1.5 space-y-1">
            {point.fills.map((fill) => (
              <li key={fill.id} className="flex items-center justify-between gap-4 font-mono text-[11px] tabular-nums">
                <span>{fill.side === "buy" ? "Buy" : "Sell"} {fill.quantity} {fill.code}</span>
                <span className="text-muted-foreground">{money(fill.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function PortfolioChart({
  state,
  feed,
  source,
  observedHistory,
  marketHistory = {},
}: {
  state: DemoState;
  feed: PortfolioFeed;
  source: FeedSource;
  observedHistory?: { date: string; dateKey: string; equity: number }[];
  marketHistory?: Record<string, DailyMarketBar[] | undefined>;
}) {
  const [range, setRange] = useState<PortfolioRange>("6m");
  const gradientId = `portfolio-area-${useId().replace(/:/g, "")}`;
  const connected = source !== "sample";
  const currentDateKey = observedHistory?.at(-1)?.dateKey ?? null;
  const fullHistory = connected
    ? observedPortfolioHistory(state, feed, currentDateKey, observedHistory ?? [], marketHistory)
    : portfolioHistory(state, feed, "all").map((point) => ({
        ...point,
        dateKey: point.date,
        startingCash: STARTING_CASH,
        fills: [],
        basis: "market" as const,
      }));
  const selectedRange = PORTFOLIO_RANGES.find((item) => item.key === range) ?? PORTFOLIO_RANGES[3];
  const history = range === "all" ? fullHistory : fullHistory.slice(-(selectedRange.days + 1));
  const first = history[0]?.equity ?? STARTING_CASH;
  const last = history.at(-1)?.equity ?? portfolioMetrics(state, feed).value;
  const gain = last - first;
  const gainPercent = first ? (gain / first) * 100 : 0;
  const period = selectedRange.label;
  const tone = gain >= 0 ? "var(--primary)" : "var(--destructive)";
  const high = Math.max(...history.map((point) => point.equity), last);
  const low = Math.min(...history.map((point) => point.equity), last);
  const fillCount = history.reduce((sum, point) => sum + point.fills.length, 0);
  const fillPoints = history.filter((point) => point.fills.length > 0);
  const stats: { label: string; value: string }[] = [
    { label: "Period high", value: money(high) },
    { label: "Period low", value: money(low) },
    { label: "Filled orders", value: String(fillCount) },
  ];

  return (
    <section
      className="surface-data overflow-hidden rounded-2xl border shadow-card"
      aria-labelledby="portfolio-chart-title"
    >
      <div className="p-4 sm:p-6">
        <PortfolioSectionHeader
          icon="performance"
          id="portfolio-chart-title"
          eyebrow="Track · understand · review"
          title="Stock portfolio"
          description="Portfolio value and every executed order, plotted against available closing prices."
          aside={<Badge variant="outline" className="rounded-full bg-tone-emerald-soft px-3 py-1 font-mono text-[10px] tracking-wide text-primary">{connected ? "ORDERS + CLOSES" : "SAMPLE HISTORY"}</Badge>}
        />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{money(last)}</p>
            <p className={`mt-1.5 flex flex-wrap items-center gap-1 font-mono text-sm font-bold tabular-nums ${gain >= 0 ? "text-primary" : "text-destructive"}`}>
              {gain >= 0 ? <ArrowUpRight className="size-4" aria-hidden /> : <ArrowDownRight className="size-4" aria-hidden />}
              {gain >= 0 ? "+" : ""}{money(gain)} ({gainPercent >= 0 ? "+" : ""}{gainPercent.toFixed(2)}%)
              <span className="font-sans font-normal text-muted-foreground">· {period}</span>
            </p>
          </div>
          <div className="flex max-w-full flex-wrap gap-1 rounded-xl border bg-muted/50 p-1" role="group" aria-label="Portfolio chart period">
            {PORTFOLIO_RANGES.map((item) => (
              <Button
                key={item.key}
                size="sm"
                variant={range === item.key ? "default" : "ghost"}
                className="h-8 min-w-9 px-2 font-mono text-[11px] uppercase"
                aria-pressed={range === item.key}
                onClick={() => setRange(item.key)}
              >
                {item.key}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x rounded-xl border bg-muted/25 py-3">
          {stats.map(({ label, value }) => (
            <div key={label} className="min-w-0 px-3 sm:px-4">
              <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
              <p data-testid={`portfolio-${label.toLowerCase().replaceAll(" ", "-")}`} className="mt-1 truncate font-mono text-xs font-bold tabular-nums sm:text-sm">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-y bg-card-strong px-1 py-4 sm:px-3">
        <div
          className="h-80 w-full sm:h-96"
          role="img"
          aria-label={`Portfolio value chart for ${period}: ${money(last)}, ${gain >= 0 ? "gain" : "loss"} ${money(Math.abs(gain))}, with ${fillCount} filled orders`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 18, right: 18, left: 4, bottom: 4 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={tone} stopOpacity={0.24} />
                  <stop offset="75%" stopColor={tone} stopOpacity={0.055} />
                  <stop offset="100%" stopColor={tone} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
              <XAxis
                dataKey="dateKey"
                tickFormatter={(value: string) => axisDate(history.find((point) => point.dateKey === value), value)}
                minTickGap={38}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickMargin={12}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={([dataMin, dataMax]: [number, number]) => {
                  const padding = Math.max((dataMax - dataMin) * 0.18, 60);
                  return [Math.floor((dataMin - padding) / 50) * 50, Math.ceil((dataMax + padding) / 50) * 50];
                }}
                tickCount={5}
                width={58}
                tickFormatter={compactMoney}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                tickMargin={8}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--muted-foreground)", strokeOpacity: 0.35, strokeDasharray: "3 3" }} />
              <ReferenceLine
                y={STARTING_CASH}
                stroke="var(--muted-foreground)"
                strokeOpacity={0.55}
                strokeDasharray="5 5"
              />
              <Area
                type="linear"
                dataKey="equity"
                name="Portfolio value"
                stroke={tone}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)", fill: tone }}
                isAnimationActive={false}
              />
              {fillPoints.map((point) => (
                <ReferenceDot
                  key={point.dateKey}
                  x={point.dateKey}
                  y={point.equity}
                  r={5}
                  fill="var(--card)"
                  stroke={tone}
                  strokeWidth={2.5}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {history.flatMap((point) => point.fills.map((fill) => (
            <li key={fill.id}>{point.date}: {fill.side} {fill.quantity} {fill.code}, filled at {money(fill.price)}</li>
          )))}
        </ul>
      </div>

      <div className="p-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-muted-foreground">
          <span className="flex items-center gap-2"><span className="h-0.5 w-5" style={{ backgroundColor: tone }} />Portfolio value</span>
          <span className="flex items-center gap-2"><span className="w-5 border-t border-dashed border-muted-foreground" />$10,000 starting cash</span>
          <span className="flex items-center gap-1.5"><CircleDot className="size-3.5" style={{ color: tone }} />Filled orders</span>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {connected
            ? "Built from every filled order, available dated market closes and recorded account closes. Order days without a market price use execution-price valuation; sample prices are never added. Excludes fees and dividends."
            : "Executed fills only; pending and rejected orders do not change history. Sample history is illustrative, excludes fees and dividends, and is not an observed return series."}
        </p>
      </div>
    </section>
  );
}
