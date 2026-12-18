import { INSTRUMENTS, quote } from "@/lib/demo-market";
import { useNavigate } from "@tanstack/react-router";
import { feedRadarPoints } from "@/lib/feed-radar";
import { RadarInformation } from "./RadarInformation";
import { useEffect, useState } from "react";
import { fillPendingNow } from "@/lib/demo-engine";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { closeDateKey } from "@/lib/portfolio-closes";
import {
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  ListChecks,
  NotebookPen,
  PieChart as PieIcon,
  ShieldCheck,
  X,
} from "lucide-react";
import { useDemo } from "./DemoProvider";
import { PortfolioHealthCheck } from "./PortfolioHealthCheck";
import { PortfolioChart } from "./PortfolioChart";
import { PortfolioOrderTicket } from "./PortfolioOrderTicket";
import { ThesisJournal } from "./ThesisJournal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CompanyProfileAccordion } from "./CompanyProfileAccordion";
import { BentoIcon, type BentoKind } from "./BrandIcons";
import { PortfolioIcon, PortfolioSectionHeader } from "./PortfolioSectionHeader";
import { isWatchlistFeed, sampleWatchlistFeed, type WatchlistFeed } from "@/lib/watchlist-feed";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { diversificationBreakdown } from "@/lib/classroom-learning";
import {
  allocationGap,
  allocationSlices,
  holdingsInDisplayOrder,
  holdingRows,
  positionsMarketValue,
  isPortfolioFeed,
  money,
  portfolioCloseLabel,
  portfolioMetrics,
  samplePortfolioFeed,
  samplePortfolioState,
  sourceLabel,
  completePortfolioFeed,
  portfolioQuoteSource,
  type FeedSource,
} from "@/lib/portfolio";

const RULES = [
  "$10,000 virtual cash to start",
  "No real money—ever",
  "No crypto, no leverage, no betting",
  "Orders fill at the latest closing price",
  "20% single-company cap",
  "40%+ ETF target (a gentle learning reminder)",
  "Thesis before trading—no thesis, no trade",
  "Balanced Mastery scoring: return + diversification + learning mastery",
];

function DataBadge({ source, date }: { source: FeedSource; date?: string | undefined }) {
  return (
    <Badge
      variant="outline"
      className={
        source === "live"
          ? "border-home-up bg-home-up text-home-navy"
          : "border-border bg-card text-foreground"
      }
    >
      {source === "live" ? (date ? `Close · ${date}` : "Close") : sourceLabel(source)}
    </Badge>
  );
}

function EmptyGuide() {
  const steps = [
    [
      "1",
      "Pick a stock or ETF",
      "Start with a broad ETF to learn how a core can spread risk, or investigate a company on Radar.",
    ],
    [
      "2",
      "Write your thesis",
      "Use one full sentence: what you noticed, your evidence, what is uncertain and when you will review.",
    ],
    [
      "3",
      "Check the guardrails",
      "Compare whole-share cost, available cash, the 20% company cap and the gentle 40% ETF target.",
    ],
    [
      "4",
      "Place the order",
      "Choose the Radar quadrant yourself and place the practice order. It fills straight away at the latest closing price.",
    ],
  ];
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Your guided first trade</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            You have $10,000 virtual cash and no holdings. Learn the process; no trade is required.
          </p>
        </div>
        <Badge>SAMPLE SIMULATION</Badge>
      </div>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([number, title, detail], index) => (
          <li key={number} className="rounded-xl border bg-tone-emerald-soft p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
              {number}
            </span>
            <h3 className="mt-3 font-bold">{title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p>
            {index < 3 ? <ArrowRight className="mt-3 size-4 text-primary" aria-hidden /> : null}
          </li>
        ))}
      </ol>
      <Button
        className="mt-5"
        onClick={() =>
          document
            .getElementById("order-ticket")
            ?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      >
        Start with the order ticket
        <ArrowRight />
      </Button>
    </section>
  );
}

function AllocationAndHealth({
  state,
  feed,
  source, news, newsSource, preview, loading,
}: {
  state: ReturnType<typeof useDemo>["state"];
  feed: ReturnType<typeof samplePortfolioFeed>;
  source: FeedSource; news: WatchlistFeed; newsSource: FeedSource; preview: boolean; loading: boolean;
}) {
  const rows = holdingRows(state, feed);
  const metrics = portfolioMetrics(state, feed);
  const core = allocationGap(state, feed);
  const prices = Object.fromEntries(
    Object.entries(feed.quotes).map(([code, item]) => [code, item.price]),
  );
  const health = diversificationBreakdown(state, prices);
  const split = allocationSlices(state, feed);
  const slices = [
    { name: "Cash", value: split.cash, color: "bg-tone-slate" },
    { name: "ETFs", value: split.etfs, color: "bg-primary" },
    { name: "Companies", value: split.companies, color: "bg-tone-violet" },
  ];
  return (
    <section className="space-y-5" aria-labelledby="allocation-health-title">
      <PortfolioSectionHeader
        icon="health"
        id="allocation-health-title"
        eyebrow="Balance · protect · reflect"
        title="Allocation & portfolio health"
        description="See how cash, companies and ETFs work together, then complete one evidence-based health check."
        aside={<><Badge className="rounded-full bg-tone-sky-soft px-3 py-1 text-tone-sky hover:bg-tone-sky-soft">ETFs {core.percent.toFixed(1)}%</Badge><Badge className="rounded-full bg-tone-emerald-soft px-3 py-1 text-primary hover:bg-tone-emerald-soft">Score {health.score}/100</Badge></>}
      />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.7fr)]">
      <section className="rounded-2xl border border-tone-violet/20 bg-linear-to-br from-card to-tone-violet-soft/50 p-5 shadow-card">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <PieIcon className="size-5 text-tone-violet" />
          Allocation
        </h2>
        <div className="mt-5 space-y-4">
          {slices.map((slice) => {
            const percent = metrics.value ? (slice.value / metrics.value) * 100 : 0;
            return (
              <div key={slice.name}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span className="font-semibold">{slice.name}</span>
                  <span>
                    {money(slice.value)} · {percent.toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-3 rounded-full bg-muted">
                  <div
                    className={`h-3 rounded-full ${slice.color}`}
                    style={{ width: `${Math.min(100, percent)}%` }}
                  />
                  {slice.name === "ETFs" ? (
                    <span
                      className="absolute -top-1 bottom-[-4px] left-[40%] w-0.5 bg-home-navy"
                      title="40% ETF target"
                      aria-label="40% ETF target"
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 rounded-lg bg-tone-violet-soft p-3 text-sm leading-relaxed">
          <p className="font-bold text-tone-violet">ETF target: 40%</p>
          <p className="mt-1">
            {core.gap > 0
              ? `ETFs are ${core.percent.toFixed(1)}%. About ${money(core.gap)} more in ETFs would reach 40% at current values.`
              : `ETFs are ${core.percent.toFixed(1)}%; the classroom target is met.`}{" "}
            This is a gentle reminder, not an order block.
          </p>
        </div>
      </section>
      <PortfolioHealthCheck state={state} feed={feed} source={source} news={news} newsSource={newsSource} preview={preview} loading={loading}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheck className="size-5 text-primary" />
            Diversification score
          </h3>
          <span className="font-mono text-2xl font-bold tabular-nums text-primary">{health.score}/100</span>
        </div>
        <Progress value={health.score} className="mt-4" aria-label="Diversification score" />
        <div className="mt-4 space-y-2 text-sm">
          <p>
            <span className="font-bold text-primary">What’s good:</span>{" "}
            {health.investedPoints > 0
              ? `${((metrics.invested / metrics.value) * 100).toFixed(1)}% is invested, and each position can be reviewed against your reasoning.`
              : "Your cash is intact while you learn the process."}
          </p>
          <p>
            <span className="font-bold text-tone-amber">Fix this first:</span>{" "}
            {health.capBreach
              ? `A company is above the 20% cap, so all spread-and-balance points are withheld.`
              : core.gap > 0
                ? "Compare your ETF share with the gentle 40% classroom target."
                : "Check fund overlap and whether your thesis still fits."}
          </p>
          <p>
            <span className="font-bold text-tone-sky">One next action:</span>{" "}
            {health.capBreach
              ? "Review the flagged company thesis and concentration at the next close; no automatic trade is suggested."
              : rows.length
                ? "Open one saved thesis and name evidence that would change your mind."
                : "Investigate a broad ETF and write a reason for practising—or waiting."}
          </p>
        </div>
        <div className="mt-4 rounded-lg bg-muted p-3 text-xs leading-relaxed">
          <p className="font-bold">Score formula</p>
          <p className="mt-1">
            ETF share (up to 40 points) + spread & balance of holdings (up to 30 points) +
            invested share of cash (up to 30 points).
          </p>
          <p className="mt-1">
            Current: {health.corePoints.toFixed(1)} + {health.spreadPoints.toFixed(1)} +{" "}
            {health.investedPoints.toFixed(1)}. ETFs count as internally diversified. A
            company-cap breach sets spread & balance to zero. Diversification does not remove risk.
          </p>
        </div>
      </PortfolioHealthCheck>
      </div>
    </section>
  );
}

function Holdings({
  state,
  feed,
  source,
  onOpen,
}: {
  state: ReturnType<typeof useDemo>["state"];
  feed: ReturnType<typeof samplePortfolioFeed>;
  source: FeedSource;
  onOpen: (code: string) => void;
}) {
  const rows = holdingsInDisplayOrder(holdingRows(state, feed));
  if (!rows.length) return null;
  const etfCount = rows.filter((row) => row.etf).length;
  const kind = (row: (typeof rows)[number]) =>
    row.etf ? (
      <span className="rounded-full bg-tone-emerald-soft px-2 py-0.5 font-sans text-[10px] font-bold text-primary">
        ETF
      </span>
    ) : null;
  const marketValue = positionsMarketValue(rows);
  const positionSources = new Set(rows.map((row) => portfolioQuoteSource(feed, row.code, source)));
  const valuationLabel = positionSources.size > 1
    ? "MIXED · INCLUDES SAMPLE"
    : sourceLabel(positionSources.values().next().value ?? source);
  const returnText = marketValue.gain === undefined
    ? "Gain / loss unavailable: a position’s buy price is missing."
    : `${marketValue.gain >= 0 ? "+" : ""}${money(marketValue.gain)}${marketValue.gainPercent !== undefined ? ` (${marketValue.gainPercent >= 0 ? "+" : ""}${marketValue.gainPercent.toFixed(2)}%)` : " (percentage unavailable)"}`;
  const returnTone = marketValue.gain !== undefined && marketValue.gain < 0 ? "text-destructive" : "text-primary";
  const guardrail = (row: (typeof rows)[number]) =>
    row.etf
      ? "ETF · counts toward 40%"
      : row.overCap
        ? `OVER CAP · ${row.weight.toFixed(1)}% > 20%`
        : `Within cap · ${row.weight.toFixed(1)}%`;
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-card sm:p-6" aria-labelledby="your-holdings-title">
      <PortfolioSectionHeader
        icon="holdings"
        id="your-holdings-title"
        eyebrow="Your practice positions"
        title="Your Holdings"
        description="Tap a ticker to open its card and buy more or sell. Values, weights and returns use the displayed close and remaining filled buy lots."
        aside={<><Badge className="rounded-full bg-tone-violet-soft px-3 py-1 text-tone-violet hover:bg-tone-violet-soft">{rows.length} positions · {etfCount} {etfCount === 1 ? "ETF" : "ETFs"}</Badge><Badge variant="outline" className="rounded-full bg-tone-emerald-soft px-3 py-1 text-primary">{valuationLabel}</Badge></>}
      />
      <div className="mt-6 hidden overflow-x-auto rounded-2xl border md:block">
        <table className="w-full min-w-[760px] table-fixed text-left text-sm">
          <colgroup><col className="w-[25%]" /><col className="w-[8%]" /><col className="w-[16%]" /><col className="w-[16%]" /><col className="w-[17%]" /><col className="w-[18%]" /></colgroup>
          <thead className="border-b bg-muted/60 text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              {[
                "Company or ETF",
                "Shares",
                "Price / day",
                "Value / weight",
                "Return since bought",
                "Guardrail",
              ].map((heading) => (
                <th key={heading} className="p-3 align-top">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.code} className="border-b align-top transition-colors last:border-0 hover:bg-tone-emerald-soft/35 motion-reduce:transition-none">
                <td className="p-3">
                  <button type="button" onClick={() => onOpen(row.code)} aria-label={`Open ${row.code} ticker card to buy more or sell`} className="group/ticker flex w-full items-center gap-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tone-violet-soft font-mono text-xs font-extrabold text-tone-violet transition-colors group-hover/ticker:bg-tone-violet group-hover/ticker:text-white motion-reduce:transition-none">{row.code}</span>
                    <span className="min-w-0"><span className="flex flex-wrap items-center gap-1.5 font-mono font-extrabold text-primary underline decoration-dotted underline-offset-4">{row.code}{kind(row)}</span><span className="block max-w-40 truncate text-xs text-muted-foreground">{row.name}</span></span>
                  </button>
                  <details className="mt-2 text-xs">
                    <summary className="cursor-pointer font-semibold text-primary">Saved thesis</summary>
                    <p className="mt-2 max-w-64 whitespace-normal leading-relaxed text-muted-foreground">{row.thesis}</p>
                  </details>
                </td>
                <td className="p-3 font-mono font-semibold tabular-nums">{row.shares}</td>
                <td className="p-3">
                  <div className="flex flex-col items-start gap-1 font-semibold">
                    <span className="font-mono tabular-nums">{money(row.price)}</span>
                    <Badge variant="outline" className="rounded-full px-2 py-0 text-[9px]">{sourceLabel(portfolioQuoteSource(feed, row.code, source))}</Badge>
                  </div>
                  <p
                    className={`mt-1 inline-flex rounded-full px-2 py-1 font-mono text-xs font-bold tabular-nums ${row.dayChange >= 0 ? "bg-tone-emerald-soft text-primary" : "bg-destructive/10 text-destructive"}`}
                  >
                    {row.dayChange >= 0 ? "+" : ""}
                    {money(row.dayChange)} · {row.dayPercent.toFixed(2)}%
                  </p>
                </td>
                <td className="p-3">
                  <p className="font-mono font-bold tabular-nums">{money(row.value)}</p>
                  <Badge variant="outline" className="mt-1 rounded-full bg-tone-sky-soft px-2 text-[10px] text-tone-sky">{row.weight.toFixed(1)}% of portfolio</Badge>
                </td>
                <td className="p-3">
                  <p className={`font-mono font-bold tabular-nums ${row.returnValue === undefined ? "" : row.returnValue >= 0 ? "text-primary" : "text-destructive"}`}>
                    {row.returnValue === undefined ? "—" : `${row.returnValue >= 0 ? "+" : ""}${money(row.returnValue)}`}
                  </p>
                  <p className={`mt-0.5 font-mono text-xs font-bold ${row.returnValue === undefined ? "" : row.returnValue >= 0 ? "text-primary" : "text-destructive"}`}>{row.returnPercent === undefined ? "Return unavailable" : `${row.returnPercent >= 0 ? "+" : ""}${row.returnPercent.toFixed(1)}%`}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {row.buyPrice === undefined ? "Buy price unavailable" : `Bought ${money(row.buyPrice)}`}
                  </p>
                </td>
                <td className="p-3 text-xs font-bold">
                  <span className={`inline-flex rounded-full px-2.5 py-1.5 ${row.overCap ? "bg-destructive/10 text-destructive" : "bg-tone-emerald-soft text-primary"}`}>{guardrail(row)}</span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-tone-emerald-soft">
            <tr className="align-top">
              <th scope="row" colSpan={3} className="p-3">
                <span className="block font-bold">Market value — total holdings</span>
                <Badge variant="outline" className="mt-1">{valuationLabel}</Badge>
              </th>
              <td className="p-3 font-mono font-bold tabular-nums">{money(marketValue.value)}</td>
              <td className={`p-3 font-mono font-bold tabular-nums ${returnTone}`}>
                {returnText}
                {marketValue.gain !== undefined ? <p className="mt-1 font-sans text-xs font-normal text-muted-foreground">since bought</p> : null}
              </td>
              <td className="p-3 text-xs leading-relaxed text-muted-foreground">
                Excludes cash and pending orders.
                {marketValue.cost !== undefined ? ` Remaining purchase cost: ${money(marketValue.cost)}.` : ""}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="mt-4 space-y-3 md:hidden">
        {rows.map((row) => (
          <article key={row.code} className="rounded-2xl border bg-linear-to-br from-card to-tone-violet-soft/45 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <button type="button" onClick={() => onOpen(row.code)} aria-label={`Open ${row.code} ticker card to buy more or sell`} className="flex min-h-11 min-w-0 items-center gap-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tone-violet-soft font-mono text-xs font-extrabold text-tone-violet">{row.code}</span>
                <span className="min-w-0"><span className="flex flex-wrap items-center gap-1.5 font-mono font-extrabold text-primary underline decoration-dotted underline-offset-4">{row.code}{kind(row)}</span><span className="block truncate text-xs text-muted-foreground">{row.name}</span></span>
              </button>
              <Badge variant="outline" className="shrink-0 rounded-full px-2 text-[9px]">{sourceLabel(portfolioQuoteSource(feed, row.code, source))}</Badge>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {[
                ["Shares", String(row.shares)],
                ["Price", money(row.price)],
                [
                  "Day change",
                  `${row.dayChange >= 0 ? "+" : ""}${money(row.dayChange)} (${row.dayPercent.toFixed(2)}%)`,
                ],
                ["Value", money(row.value)],
                ["Weight", `${row.weight.toFixed(1)}%`],
                [
                  "Since bought",
                  row.returnValue === undefined
                    ? "—"
                    : `${row.returnValue >= 0 ? "+" : ""}${money(row.returnValue)} (${row.returnPercent?.toFixed(1)}%)`,
                ],
                ["Buy price", row.buyPrice === undefined ? "Unavailable" : money(row.buyPrice)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 border-t pt-3">
              <p className="text-xs font-semibold text-muted-foreground">Saved thesis</p>
              <p className="mt-1 text-xs leading-relaxed">{row.thesis}</p>
            </div>
            <p
              className={`mt-3 rounded-lg p-2 text-xs font-bold ${row.overCap ? "bg-tone-amber-soft text-destructive" : "bg-tone-emerald-soft text-primary"}`}
            >
              {guardrail(row)}
            </p>
          </article>
        ))}
        <section className="rounded-xl border bg-tone-emerald-soft p-4" aria-label="Market value — total holdings">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <h3 className="font-bold">Market value — total holdings</h3>
            <p className="font-mono font-bold tabular-nums">{money(marketValue.value)}</p>
          </div>
          <Badge variant="outline" className="mt-2">{valuationLabel}</Badge>
          <p className={`mt-3 font-mono text-sm font-bold tabular-nums ${returnTone}`}>
            {returnText}{marketValue.gain !== undefined ? " since bought" : ""}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Excludes cash and pending orders.
            {marketValue.cost !== undefined ? ` Remaining purchase cost: ${money(marketValue.cost)}.` : ""}
          </p>
        </section>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Market value combines your holdings at the displayed close. Unrealised gain / loss excludes sold shares, fees and dividends.
        {positionSources.size > 1 ? " Includes sample prices for uncovered holdings; check each ticker’s badge." : ""}
      </p>
    </section>
  );
}

export function PortfolioDemo() {
  const { state, setState, ready, workspaceId, guest, setTradeCode } = useDemo();
  const closes = useQuery({
    queryKey: ["portfolio-closes", workspaceId],
    enabled: ready && !guest,
    queryFn: async () => {
      const { data, error } = await supabase.from("portfolio_daily_closes")
        .select("close_date, close_label, equity, day_change, day_percent")
        .eq("user_id", workspaceId).order("close_date", { ascending: false }).limit(253);
      if (error) throw error;
      return (data ?? []).reverse();
    },
    // Closes are recorded once a night: no background polling, matching the market feed cadence.
    staleTime: 30 * 60_000,
    refetchOnWindowFocus: "always",
  });
  const [mode, setMode] = useState<"mine" | "sample">("mine");
  const [profileCode, setProfileCode] = useState("");
  const [cardCode, setCardCode] = useState<string | null>(null);
  const [ticketSide, setTicketSide] = useState<"buy" | "sell">("buy");
  const navigate = useNavigate();
  const sampleFeed = samplePortfolioFeed(state.day);
  const market = useMarketFeed("portfolio", sampleFeed, isPortfolioFeed);
  const evidence = useMarketFeed("watchlist", sampleWatchlistFeed(state.day), isWatchlistFeed);
  const displayState = mode === "sample" ? samplePortfolioState() : state;
  const rawFeed =
    mode === "sample" && market.source === "sample"
      ? samplePortfolioFeed(displayState.day)
      : market.data;
  const feed = completePortfolioFeed(rawFeed, displayState.day);
  const source: FeedSource =
    mode === "sample" && market.source === "sample" ? "sample" : market.source;
  const metrics = portfolioMetrics(displayState, feed);
  // Orders left waiting by the old queue settle at the latest close once prices have arrived.
  const hasPending = state.orders.some((order) => order.status === "pending");
  useEffect(() => {
    if (!ready || !hasPending || market.loading) return;
    const latest = completePortfolioFeed(market.data, state.day);
    setState((old) =>
      fillPendingNow(
        old,
        (code) => latest.quotes[code]?.price,
        (next) => portfolioMetrics(next, latest).value,
      ),
    );
  }, [ready, hasPending, market.loading, market.data, state.day, setState]);
  // The same ticker card Watchlist opens, fed by the same end-of-day observations.
  const cardSample = sampleWatchlistFeed(displayState.day);
  const cardQuotes = { ...cardSample.items, ...evidence.data.items };
  const cardPoints = cardCode
    ? feedRadarPoints({ ...cardSample, closeDate: evidence.data.closeDate, index: evidence.data.index, items: cardQuotes }, displayState.day, Object.keys(displayState.holdings).filter((code) => (displayState.holdings[code] ?? 0) > 0))
    : [];
  const cardPoint = cardPoints.find((point) => point.code === cardCode);
  const cardRow = cardCode ? holdingRows(displayState, feed).find((row) => row.code === cardCode) : undefined;
  const openTicket = (side: "buy" | "sell") => {
    if (!cardCode) return;
    setTicketSide(side);
    setTradeCode(cardCode);
    setCardCode(null);
  };
  const currentDate = closeDateKey(feed.closeDate);
  const observedHistory = source !== "sample" && mode === "mine" && currentDate
    ? [...(closes.data ?? []).filter(point => point.close_date < currentDate)
        .map(point => ({ date: point.close_label, dateKey: point.close_date, equity: point.equity })),
        { date: feed.closeDate, dateKey: currentDate, equity: metrics.value }]
    : undefined;
  const mixed = Object.entries(displayState.holdings).some(([code, shares]) => shares > 0 && portfolioQuoteSource(feed, code, source) === "sample") && source !== "sample";
  const empty = holdingRows(displayState, feed).length === 0;
  const activity = [...displayState.orders].reverse();
  const holdingCodes = Object.entries(displayState.holdings)
    .filter(([, shares]) => shares > 0)
    .map(([code]) => code);
  const selectedProfileCode = holdingCodes.includes(profileCode) ? profileCode : (holdingCodes[0] ?? "");
  const core = allocationGap(displayState, feed);
  const health = diversificationBreakdown(displayState, Object.fromEntries(Object.entries(feed.quotes).map(([code, item]) => [code, item.price])));
  const thesisCount = displayState.orders.filter((order) => order.thesis.trim().length > 0).length;
  const kpis: { label: string; value: string; note: string; kind: BentoKind }[] = [
    { label: "Virtual Equity", value: money(metrics.value), note: "Practice AUD", kind: "equity" },
    { label: "ETFs", value: `${core.percent.toFixed(1)}%`, note: "40% gentle target", kind: "core" },
    { label: "Diversification score", value: `${health.score}/100`, note: "Learning indicator", kind: "balance" },
    { label: "Radar Theses", value: String(thesisCount), note: "Reasons recorded", kind: "thesis" },
  ];
  if (!ready)
    return (
      <div className="space-y-5" aria-label="Loading Portfolio" role="status">
        <div className="h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
        <div className="h-96 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
        <span className="sr-only">Loading your practice portfolio…</span>
      </div>
    );
  return (
    <div className="space-y-12 pb-20">
      <section aria-labelledby="portfolio-overview-title" className="relative isolate overflow-hidden rounded-[2rem] bg-home-hero p-5 text-home-on-navy shadow-home-glow sm:p-8">
        <div className="absolute -right-20 -top-24 -z-10 size-80 rounded-full bg-home-up/15 blur-3xl" aria-hidden />
        <div className="absolute -bottom-28 left-1/4 -z-10 size-72 rounded-full bg-home-violet/20 blur-3xl" aria-hidden />
        <div className="relative grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full border border-home-up/40 bg-home-up/15 px-3 py-1 text-[10px] tracking-[0.14em] text-home-up hover:bg-home-up/15">PRACTICE · REFLECT · REVIEW</Badge>
              <DataBadge source={mixed ? "sample" : source} date={feed.closeDate} />
            </div>
            <h1 id="portfolio-overview-title" className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Your portfolio <span className="text-home-up">today</span></h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-home-on-navy-muted sm:text-base">See what you own, understand what changed, and make your next decision with evidence—not pressure.</p>
          </div>
          <PortfolioIcon name="overview" priority className="mx-auto size-40 drop-shadow-2xl sm:size-48 lg:size-52" />
        </div>
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Portfolio value", money(metrics.value), `${sourceLabel(source)} · ${feed.closeDate}`],
            [
              "Day change",
              `${metrics.dayChange >= 0 ? "+" : ""}${money(metrics.dayChange)} (${metrics.dayPercent.toFixed(2)}%)`,
              "Current holdings × close-to-close movement",
            ],
            [
              "Total profit / loss",
              `${metrics.totalProfit >= 0 ? "+" : ""}${money(metrics.totalProfit)}`,
              "Against $10,000 virtual starting cash",
            ],
            ["Cash available", money(metrics.cash), "Virtual AUD only"],
          ].map(([label, value, detail]) => (
            <div key={label} className="min-w-0 rounded-2xl border border-home-on-navy/15 bg-home-on-navy/5 p-4 backdrop-blur-sm">
              <p className="text-[10px] font-bold uppercase tracking-wide text-home-on-navy-muted">{label}</p>
              <p className={`mt-2 break-words font-mono text-lg font-bold tabular-nums sm:text-2xl ${label === "Day change" ? (metrics.dayChange >= 0 ? "text-home-up" : "text-home-down") : label === "Total profit / loss" ? (metrics.totalProfit >= 0 ? "text-home-up" : "text-home-down") : ""}`}>{value}</p>
              <p className="mt-1.5 text-[10px] leading-relaxed text-home-on-navy-muted">{detail}</p>
            </div>
          ))}
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2 border-t border-home-up/25 pt-5" role="group" aria-label="Portfolio view">
          <Button size="sm" variant={mode === "mine" ? "secondary" : "ghost"} className={mode === "mine" ? "rounded-full px-4" : "rounded-full px-4 text-home-on-navy"} aria-pressed={mode === "mine"} onClick={() => setMode("mine")}>My portfolio</Button>
          <Button size="sm" variant={mode === "sample" ? "secondary" : "ghost"} className={mode === "sample" ? "rounded-full px-4" : "rounded-full px-4 text-home-on-navy"} aria-pressed={mode === "sample"} onClick={() => setMode("sample")}>
            Guided sample <Badge variant="outline" className="ml-1">SAMPLE</Badge>
          </Button>
        </div>
      </section>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Portfolio learning indicators">
        {kpis.map((kpi) => {
          const tone = kpi.kind === "equity" ? "border-primary/25 bg-linear-to-br from-tone-emerald-soft to-card" : kpi.kind === "core" ? "border-tone-sky/25 bg-linear-to-br from-tone-sky-soft to-card" : kpi.kind === "balance" ? "border-tone-teal/25 bg-linear-to-br from-tone-teal-soft to-card" : "border-tone-violet/25 bg-linear-to-br from-tone-violet-soft to-card";
          return <div key={kpi.label} className={`rounded-2xl border p-4 shadow-card sm:p-5 ${tone}`}>
            <div className="flex items-center justify-between gap-2"><BentoIcon kind={kpi.kind} className="size-12" /><Badge variant="outline" className="rounded-full bg-card/70 text-[9px] tracking-wide">LEARNING</Badge></div>
            <dt className="mt-4 text-xs font-bold text-muted-foreground">{kpi.label}</dt>
            <dd className="mt-1 font-mono text-2xl font-extrabold tabular-nums">{kpi.value}</dd>
            <p className="mt-1 text-[11px] text-muted-foreground">{kpi.note}</p>
          </div>;
        })}
      </dl>
      <details className="group rounded-2xl border bg-card/70 px-4 py-3 shadow-card">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-bold [&::-webkit-details-marker]:hidden">How CLOSE, CACHED and SAMPLE data badges work<ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden /></summary>
        <p className="mt-3 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
          CLOSE means a valid end-of-day feed response; CACHED means the last valid saved feed response; SAMPLE means fictional classroom data. Fallback order: live feed → last saved close → labelled sample. Practice orders and fills remain simulated.
          {mixed ? " Portfolio totals include sample prices for uncovered holdings; check each holding's price badge." : ""}
        </p>
      </details>
      <section className="overflow-hidden rounded-2xl border border-tone-violet/20 bg-linear-to-r from-tone-violet-soft via-card to-tone-emerald-soft p-4 shadow-card sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BentoIcon kind="portfolio" className="size-12 border-tone-violet/20" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-tone-violet">Market context</p>
              <h2 className="mt-0.5 font-display text-xl font-extrabold">ASX 200 · {feed.index.level.toLocaleString("en-AU")}</h2>
              <p className="mt-1 text-xs text-muted-foreground">Close {feed.index.date}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={`rounded-full px-3 py-1 font-mono ${feed.index.change >= 0 ? "bg-tone-emerald-soft text-primary hover:bg-tone-emerald-soft" : "bg-destructive/10 text-destructive hover:bg-destructive/10"}`}>{feed.index.change >= 0 ? "+" : ""}{feed.index.change.toFixed(2)}%</Badge>
            <DataBadge source={source} date={feed.closeDate} />
          </div>
        </div>
      </section>
      <PortfolioChart
        state={displayState}
        feed={feed}
        source={mode === "sample" ? "sample" : source}
        marketHistory={Object.fromEntries(Object.entries(evidence.data.items).map(([code, item]) => [code, item.daily]))}
        {...(observedHistory ? { observedHistory } : {})}
      />
      <Holdings state={displayState} feed={feed} source={source} onOpen={setCardCode} />
      {empty && mode === "mine" ? <EmptyGuide /> : null}
      <AllocationAndHealth state={displayState} feed={feed} source={source} news={evidence.data} newsSource={evidence.source} preview={mode === "sample"} loading={market.loading || evidence.loading} />
      <section className="space-y-5 rounded-2xl border bg-card p-4 shadow-card sm:p-6" aria-labelledby="holding-profiles-title">
        <PortfolioSectionHeader
          icon="profiles"
          id="holding-profiles-title"
          eyebrow="Investigate what you own"
          title="Company profiles"
          description="Choose a holding to investigate its business, risks, financial figures and supplied briefings."
          aside={<Badge className="rounded-full bg-tone-violet-soft px-3 py-1 text-tone-violet hover:bg-tone-violet-soft">{holdingCodes.length} available</Badge>}
        />
        {holdingCodes.length ? <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a holding company profile">
            {holdingCodes.map(code => <Button key={code} type="button" size="sm" variant={selectedProfileCode === code ? "default" : "outline"} aria-pressed={selectedProfileCode === code} onClick={() => setProfileCode(code)}>{code}</Button>)}
          </div>
          <CompanyProfileAccordion key={selectedProfileCode} ticker={selectedProfileCode} />
        </> : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No holdings yet. Your company profiles will appear here after a practice buy fills.</p>}
      </section>
      {mode === "mine" ? (
        <PortfolioOrderTicket feed={feed} source={source} onQueued={() => setMode("mine")} requestedSide={ticketSide} />
      ) : (
        <section className="rounded-2xl border border-dashed bg-card p-5 text-center">
          <p className="text-sm text-muted-foreground">
            The guided sample is read-only. Switch to My portfolio to place your own practice order.
          </p>
          <Button className="mt-3" onClick={() => setMode("mine")}>
            Start my $10,000 practice
          </Button>
        </section>
      )}
      <section className="space-y-5" aria-labelledby="portfolio-activity-title">
        <PortfolioSectionHeader
          icon="activity"
          id="portfolio-activity-title"
          eyebrow="Decisions · reasoning · next steps"
          title="Activity & reflection"
          description="Review every decision, revisit your reasoning and choose one useful next step."
          aside={<Badge className="rounded-full bg-tone-sky-soft px-3 py-1 text-tone-sky hover:bg-tone-sky-soft">{activity.length} decisions</Badge>}
        />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.6fr)]">
        <section className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <ListChecks className="size-5 text-tone-sky" />
            Activity log
          </h2>
          {activity.length ? (
            <ol className="mt-4 space-y-3">
              {activity.map((order) => (
                <li key={order.id} className="rounded-2xl border bg-linear-to-br from-card to-tone-sky-soft/35 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">
                        {order.side === "buy" ? "Buy" : "Sell"} {order.quantity} {order.code}
                        {quote(order.code, displayState.day)?.etf ? (
                          <span className="ml-2 rounded-full bg-tone-sky-soft px-2 py-0.5 text-[10px] font-bold text-tone-sky">
                            ETF
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {portfolioCloseLabel(order.placedDay)} · {order.quadrant}
                        {order.fillPrice === undefined ? "" : ` · filled at ${money(order.fillPrice)}`}
                      </p>
                    </div>
                    <Badge variant={order.status === "rejected" ? "destructive" : "outline"} className={`rounded-full ${order.status === "filled" ? "bg-tone-emerald-soft text-primary" : ""}`}>
                      {order.status === "pending"
                        ? "Queued"
                        : order.status[0]?.toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                  <p className="mt-3 rounded-xl bg-muted/45 p-3 text-sm leading-relaxed">
                    <span className="font-semibold">Thesis: </span>
                    {order.thesis}
                  </p>
                  {order.reason ? (
                    <p className="mt-2 rounded-lg bg-tone-amber-soft p-3 text-sm leading-relaxed text-destructive">
                      {order.reason}
                    </p>
                  ) : null}
                  {order.status === "pending" && mode === "mine" ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2"
                      onClick={() =>
                        setState((old) => ({
                          ...old,
                          orders: old.orders.map((item) =>
                            item.id === order.id ? { ...item, status: "cancelled" } : item,
                          ),
                        }))
                      }
                    >
                      <X />
                      Cancel order
                    </Button>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No orders yet. Your filled and rejected decisions will appear here with their
              reasoning.
            </p>
          )}
        </section>
        <div className="space-y-5">
          <section className="rounded-2xl border bg-tone-violet-soft p-5 shadow-card">
            <NotebookPen className="size-6 text-tone-violet" />
            <h2 className="mt-3 text-xl font-bold">What to do next</h2>
            <p className="mt-2 text-sm leading-relaxed">
              {empty && mode === "mine"
                ? "Make your first practice decision, starting by investigating an ETF. Waiting is valid too."
                : displayState.holdings["CSL"]
                  ? "Review the CSL thesis: what evidence would change your consolidation explanation?"
                  : "Review one saved thesis against the next close and name one uncertainty."}
            </p>
            {empty && mode === "mine" ? (
              <Button
                className="mt-4"
                onClick={() =>
                  document.getElementById("order-ticket")?.scrollIntoView({ block: "start" })
                }
              >
                Make my first trade
                <ArrowRight />
              </Button>
            ) : null}
          </section>
          <details className="group rounded-2xl border bg-card shadow-card">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <PortfolioIcon name="rules" className="size-14" />
              <span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-display text-lg font-extrabold"><BookOpenCheck className="size-5 text-primary" />Sandbox rules</span><span className="mt-0.5 block text-xs text-muted-foreground">Virtual money, closing prices and practice guardrails</span></span>
              <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
            </summary>
            <ol className="grid gap-2 border-t p-4">
              {RULES.map((rule, index) => (
                <li key={rule} className="flex items-center gap-2 rounded-lg bg-tone-emerald-soft/60 p-2 text-xs leading-relaxed">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground">{index + 1}</span>
                  {rule}
                </li>
              ))}
            </ol>
          </details>
        </div>
        </div>
      </section>
      <RadarInformation
        key={cardCode ?? "none"}
        point={cardPoint}
        open={Boolean(cardPoint)}
        onOpenChange={(open) => { if (!open) setCardCode(null); }}
        onRotation={(ticker) => { setCardCode(null); if (guest) navigate({ to: "/demo", search: { panel: "radar", ticker }, hash: "rotation-lens" }); else navigate({ to: "/radar", search: { ticker }, hash: "rotation-lens" }); }}
        initialSection="review"
        held={Boolean(cardRow)}
        saved={state.watchlist.includes(cardCode ?? "")}
        tradable={INSTRUMENTS.some((item) => item.code === cardCode)}
        ready={ready}
        currentSession={mode === "mine"}
        source={cardCode && evidence.data.items[cardCode] ? evidence.source : "sample"}
        closeDate={evidence.data.closeDate}
        quote={cardCode ? cardQuotes[cardCode] : undefined}
        cash={displayState.cash}
        sinceBuy={cardRow?.returnPercent}
        onWatchlist={() => {
          const code = cardCode;
          if (!code || mode !== "mine") return;
          setState((old) => ({ ...old, watchlist: old.watchlist.includes(code) ? old.watchlist.filter((item) => item !== code) : [...old.watchlist, code] }));
        }}
        onTrade={() => openTicket("buy")}
        onSell={() => openTicket("sell")}
        comparisonPoints={cardPoints}
        quoteFor={(code: string) => cardQuotes[code]}
      />
      {mode === "mine" ? (
        <details className="group rounded-2xl border bg-card p-5 shadow-card">
          <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
            <PortfolioIcon name="activity" className="size-12" />
            <span className="min-w-0 flex-1"><span className="block font-display text-lg font-extrabold">Thesis Journal & post-trade reflections</span><span className="mt-0.5 block text-xs font-normal text-muted-foreground">Review the reasoning behind your filled orders</span></span>
            <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
          </summary>
          <div className="mt-5">
            <ThesisJournal />
          </div>
        </details>
      ) : null}
    </div>
  );
}
