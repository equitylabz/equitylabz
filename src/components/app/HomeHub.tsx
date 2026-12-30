import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";
import { toast } from "sonner";
import home from "@/assets/home-icons/home.webp.asset.json";
import { useAccount } from "@/hooks/use-account";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { useTower } from "@/hooks/use-tower";
import { FLOORS } from "@/lib/equity-tower";
import { money } from "@/lib/demo-market";
import { feedRadarPoints } from "@/lib/feed-radar";
import { evidenceLabel, floorSummary, homeAction, modulesDone, shortcutAccess, topMovers, watchingCounts } from "@/lib/home-summary";
import { arrow, isIndexFeed, sampleIndex, signed } from "@/lib/market-feed";
import { allocationSlices, completePortfolioFeed, isPortfolioFeed, portfolioMetrics, samplePortfolioFeed, type FeedSource } from "@/lib/portfolio";
import { PORTFOLIO_ICONS } from "@/lib/portfolio-icons";
import { WATCHLIST_ITEMS } from "@/lib/watchlist-data";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useDemo } from "./DemoProvider";
import { FLOOR_ICONS } from "./EquityTower";
import { RadarInformation } from "./RadarInformation";
import { RadarIllustration } from "./RadarVisuals";
import { WatchlistOrderDialog } from "./WatchlistOrderDialog";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const cta = "min-h-12 w-full justify-between gap-3 whitespace-normal px-5 py-2 text-left text-base font-bold sm:w-auto sm:max-w-sm";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-muted motion-reduce:animate-none ${className}`} />;
}

function weakest(a: FeedSource, b: FeedSource): FeedSource {
  return a === "sample" || b === "sample" ? "sample" : a === "cached" || b === "cached" ? "cached" : "live";
}

function Tile({ icon, title, tone, children, footer }: { icon: ReactNode; title: string; tone: string; children: ReactNode; footer: string }) {
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className={`grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl border ${tone}`}>{icon}</span>
        <h3 className="min-w-0 wrap-anywhere font-display text-lg font-extrabold leading-tight tracking-tight">{title}</h3>
      </div>
      <div className="flex-1 text-sm text-muted-foreground">{children}</div>
      {footer ? <div className="text-sm font-bold text-primary">{footer}</div> : null}
    </div>
  );
}
const tileClass = `group block h-full rounded-2xl border-2 border-transparent bg-card p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${focus}`;
const icon = (src: string | undefined) => <img src={src} alt="" width={64} height={64} loading="lazy" className="size-16 object-contain" />;

export function HomeHub() {
  const account = useAccount();
  const navigate = useNavigate();
  const { state, setState, ready, setActiveModule } = useDemo();
  const tower = useTower();
  const isTeacher = account.roles.includes("teacher");
  const loaded = ready && !tower.loading;

  const sample = useMemo(() => sampleWatchlistFeed(state.day), [state.day]);
  const feed = useMarketFeed("watchlist", sample, isWatchlistFeed);
  const index = useMarketFeed("index", sampleIndex(state.day), isIndexFeed);
  const market = useMarketFeed("portfolio", samplePortfolioFeed(state.day), isPortfolioFeed);

  const [cardCode, setCardCode] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const quotes = useMemo(() => Object.fromEntries(WATCHLIST_ITEMS.map((item) => [item.code, feed.data.items[item.code] ?? sample.items[item.code]!])), [feed.data, sample]);
  const points = useMemo(() => feedRadarPoints({ ...sample, closeDate: feed.data.closeDate, index: feed.data.index, items: quotes }, state.day, WATCHLIST_ITEMS.map((item) => item.code)), [feed.data, quotes, sample, state.day]);
  const cardItem = WATCHLIST_ITEMS.find((item) => item.code === cardCode);
  const orderItem = WATCHLIST_ITEMS.find((item) => item.code === orderCode) ?? null;

  const action = homeAction(isTeacher, tower.status, tower.evidence);
  const floor = floorSummary(tower.status, tower.evidence);
  const access = shortcutAccess(tower.status, isTeacher);
  const movers = topMovers(feed.data.items, WATCHLIST_ITEMS);
  const marketSource = weakest(feed.source, index.source);
  const marketLoading = (feed.loading || index.loading) && marketSource === "sample";
  const watching = watchingCounts(state.watchlist, WATCHLIST_ITEMS);
  const modules = modulesDone(state);
  const priced = completePortfolioFeed(market.data, state.day);
  const metrics = portfolioMetrics(state, priced);
  const slices = allocationSlices(state, priced);
  const held = Object.entries(state.holdings).filter(([, shares]) => shares > 0).map(([code]) => code);
  const estimate = market.source === "sample" || held.some((code) => priced.sampleCodes?.includes(code));
  const share = (part: number) => (metrics.value > 0 ? (part / metrics.value) * 100 : 0);
  const up = index.data.change >= 0;

  function go() {
    if (action.kind === "teacher") return void navigate({ to: "/teacherboard" });
    if (action.kind === "tower") return void navigate({ to: "/dashboard", search: action.task ? { task: action.task } : {} });
    if (action.kind === "learn") {
      if (action.module) setActiveModule(action.module);
      return void navigate({ to: "/equityed", search: action.module ? { open: action.module } : {} });
    }
    void navigate({ to: action.to });
  }
  function toggleWatch() {
    if (!cardItem) return;
    const saved = state.watchlist.includes(cardItem.code);
    setState((old) => ({ ...old, watchlist: saved ? old.watchlist.filter((code) => code !== cardItem.code) : [...new Set([...old.watchlist, cardItem.code])] }));
    toast.success(saved ? `${cardItem.code} removed from your Watchlist` : `${cardItem.code} added to your Watchlist`);
  }

  return (
    <div className="space-y-8 pb-16">
      {/* 1 · Welcome and the one next task */}
      <section aria-labelledby="home-title" className="grid gap-5 rounded-3xl border bg-linear-to-br from-tone-emerald-soft via-card to-tone-violet-soft p-5 shadow-card sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:gap-5">
          <img src={home.url} alt="" width={400} height={400} fetchPriority="high" className="size-20 shrink-0 rounded-3xl border bg-card object-contain shadow-card sm:size-24" />
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-tone-violet">Home</p>
            <h1 id="home-title" className="font-display text-2xl font-extrabold tracking-tight wrap-anywhere sm:text-3xl">Welcome back, {account.handle}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              {isTeacher ? <Badge variant="secondary">Teacher</Badge> : loaded ? (
                <span className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 font-semibold">
                  <img src={FLOOR_ICONS[tower.status.floor.id]} alt="" width={28} height={28} className="size-7 rounded-full object-contain" />
                  Floor {tower.status.floor.id} · {tower.status.floor.name}
                </span>
              ) : <Skeleton className="h-9 w-40" />}
              {account.className ? <span className="rounded-full bg-card px-3 py-1.5 font-semibold text-muted-foreground">{account.className}</span> : null}
            </div>
          </div>
        </div>
        <div className="min-w-0">
          {loaded || isTeacher ? (
            <>
              {action.kind === "teacher" || (action.kind === "tower" && !action.task && action.label === "Open the Equity Tower") ? null : <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.16em] text-muted-foreground">Your next task</p>}
              <Button onClick={go} className={cta}><span className="min-w-0">{action.label}</span><ArrowRight className="size-5 shrink-0" aria-hidden /></Button>
            </>
          ) : <Skeleton className="h-12 w-64 max-w-full" />}
        </div>
      </section>

      <div className={`grid gap-6 ${isTeacher ? "" : "lg:grid-cols-2"}`}>
        {/* 2 · Your floor, compact */}
        {isTeacher ? null : (
          <section aria-labelledby="home-floor-title" className="flex flex-col rounded-3xl border bg-card p-5 shadow-card sm:p-6">
            {loaded ? (
              <>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <img src={FLOOR_ICONS[tower.status.floor.id]} alt="" width={80} height={80} loading="lazy" className="size-20 shrink-0 rounded-2xl bg-secondary object-contain p-1" />
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Your floor · {tower.status.floor.id} of 7</p>
                    <h2 id="home-floor-title" className="font-display text-2xl font-extrabold tracking-tight">{tower.status.floor.name}</h2>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm tabular-nums">
                  <span className="font-bold text-gold-foreground">★ {tower.status.xp.toLocaleString("en-AU")} XP</span>
                  <span className="text-muted-foreground">{floor.xpLine}</span>
                </div>
                <Progress value={floor.progress * 100} aria-label="XP progress to the next floor" className="mt-2 h-3" />
                <p className="mt-4 text-base font-semibold" data-testid="home-floor-line">{floor.line}</p>
                <ol className="mt-5 grid h-52 shrink-0 grid-cols-7 grid-rows-7 rounded-2xl bg-secondary px-3 py-7 sm:h-56 sm:px-4 sm:py-8" aria-label="The seven floors of the Equity Tower">
                  {FLOORS.map((item) => {
                    const here = item.id === tower.status.floor.id;
                    const reached = item.id < tower.status.floor.id;
                    return (
                      <li key={item.id} aria-label={`Floor ${item.id}, ${item.name}: ${here ? "your floor" : reached ? "completed" : "ahead"}`} aria-current={here ? "step" : undefined} style={{ gridColumn: item.id, gridRow: 8 - item.id }} className="flex flex-col items-center justify-center gap-1">
                        <img src={FLOOR_ICONS[item.id]} alt="" width={56} height={56} loading="lazy" className={`size-9 shrink-0 object-contain p-0.5 sm:size-12 ${here ? "rounded-full bg-card ring-3 ring-tone-emerald shadow-[0_0_18px_4px_var(--tone-emerald-soft),0_0_8px_var(--tone-emerald)]" : reached ? "rounded-xl bg-card" : "rounded-xl opacity-40 grayscale"}`} />
                        <span aria-hidden className={`font-mono text-[11px] font-bold ${here ? "text-tone-emerald" : "text-muted-foreground"}`}>F{item.id}</span>
                      </li>
                    );
                  })}
                </ol>
                <Link to="/dashboard" className={`mt-4 inline-flex min-h-11 items-center gap-1 self-start rounded-lg text-sm font-bold text-primary ${focus}`}>Open the Equity Tower <ArrowRight className="size-4" aria-hidden /></Link>
              </>
            ) : <><h2 id="home-floor-title" className="sr-only">Your floor</h2><Skeleton className="h-48" /></>}
          </section>
        )}

        {/* 3 · Market at the close */}
        <section aria-labelledby="home-market-title" className="flex flex-col rounded-3xl border bg-card p-5 shadow-card sm:p-6">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
            <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border bg-tone-sky-soft">{icon(PORTFOLIO_ICONS.performance)}</span>
            <div className="min-w-0">
              <h2 id="home-market-title" className="font-display text-2xl font-extrabold tracking-tight">Market at the close</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" className="bg-card" data-testid="home-evidence">{marketLoading ? "Loading closing evidence…" : evidenceLabel(marketSource)}</Badge>
                {marketLoading ? null : <span className="tabular-nums">Close · {feed.data.closeDate}</span>}
              </div>
            </div>
          </div>
          {marketLoading ? <Skeleton className="mt-5 h-44" /> : (
            <>
              <p className="mt-5 text-xs font-bold uppercase tracking-wide text-muted-foreground">ASX 200{marketSource === "sample" ? " · sample" : ""}</p>
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono tabular-nums">
                <span className="text-3xl font-bold sm:text-4xl">{index.data.level.toLocaleString("en-AU", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
                <span className={`text-base font-bold ${up ? "text-primary" : "text-destructive"}`}>{arrow(index.data.points)} {signed(index.data.points)} ({signed(index.data.change, 2)}%)</span>
              </p>
              <h3 className="mt-5 text-xs font-bold uppercase tracking-wide text-muted-foreground">Biggest moves at the close</h3>
              <ul className="mt-2 flex-1 space-y-2">
                {movers.map((mover) => (
                  <li key={mover.code}>
                    <button type="button" onClick={() => setCardCode(mover.code)} aria-label={`Open ${mover.code} ticker card`} className={`grid min-h-12 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card px-3 py-2 text-left transition-colors hover:border-primary/50 motion-reduce:transition-none ${focus}`}>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2"><span className="font-mono text-sm font-extrabold">{mover.code}</span>{mover.etf ? <Badge variant="default" className="text-[10px]">ETF</Badge> : null}</span>
                        <span className="block truncate text-xs text-muted-foreground">{mover.name}</span>
                      </span>
                      <span className={`font-mono text-sm font-bold tabular-nums ${mover.change >= 0 ? "text-primary" : "text-destructive"}`}>{arrow(mover.change)} {signed(mover.change, 2)}%</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">A big move is something to investigate, not a reason to buy or sell.</p>
            </>
          )}
          <Link to="/dashboard" hash="today-market" className={`mt-4 inline-flex min-h-11 items-center gap-1 self-start rounded-lg text-sm font-bold text-primary ${focus}`}>Read the full market summary <ArrowRight className="size-4" aria-hidden /></Link>
        </section>
      </div>

      {/* 4 · Shortcuts */}
      <section aria-labelledby="home-shortcuts-title" className="space-y-4">
        <h2 id="home-shortcuts-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Jump back in</h2>
        <ul className={`grid gap-4 sm:grid-cols-2 ${access.competition ? "lg:grid-cols-3" : "xl:grid-cols-4"}`}>
          <li><Link to="/watchlist" className={tileClass}>
            <Tile icon={icon(WATCHLIST_ICONS["watchlist"])} title="Watchlist" tone="bg-tone-sky-soft" footer="Open Watchlist →">
              <span className="block font-mono text-xl font-bold tabular-nums text-foreground">{watching.companies + watching.etfs}</span>
              watching · {watching.companies} {watching.companies === 1 ? "company" : "companies"}, {watching.etfs} {watching.etfs === 1 ? "ETF" : "ETFs"}
            </Tile>
          </Link></li>
          <li><Link to="/portfolio" className={tileClass}>
            <Tile icon={icon(PORTFOLIO_ICONS.overview)} title="Portfolio" tone="bg-tone-emerald-soft" footer={held.length ? "Review holdings →" : "Open Portfolio →"}>
              <span className="block font-mono text-xl font-bold tabular-nums text-foreground">{money(metrics.value)}</span>
              {estimate && held.length ? "Estimate · includes sample prices" : "Practice money"}
              <span className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`Cash ${share(slices.cash).toFixed(0)}%, ETFs ${share(slices.etfs).toFixed(0)}%, companies ${share(slices.companies).toFixed(0)}%`}>
                <span className="bg-tone-slate" style={{ width: `${share(slices.cash)}%` }} />
                <span className="bg-tone-emerald" style={{ width: `${share(slices.etfs)}%` }} />
                <span className="bg-tone-violet" style={{ width: `${share(slices.companies)}%` }} />
              </span>
              <span className="mt-1.5 block text-xs tabular-nums">Cash {share(slices.cash).toFixed(0)}% · ETFs {share(slices.etfs).toFixed(0)}% · Companies {share(slices.companies).toFixed(0)}%</span>
              {access.portfolioEarly ? <span className="mt-1.5 block text-xs font-semibold text-tone-violet">Practice orders begin at Banker (Floor 3)</span> : null}
            </Tile>
          </Link></li>
          <li><Link to="/equityed" className={tileClass}>
            <Tile icon={icon(WATCHLIST_ICONS["newsroom"])} title="Equity Literacy" tone="bg-tone-violet-soft" footer={modules.done ? "Continue learning →" : "Start Module 1 →"}>
              <span className="block font-mono text-xl font-bold tabular-nums text-foreground">{modules.done} / {modules.total}</span>
              modules completed
              <Progress value={(modules.done / modules.total) * 100} aria-label="Modules completed" className="mt-2" />
            </Tile>
          </Link></li>
          <li>{access.radarLocked ? (
            <div className="h-full rounded-2xl border-2 border-dashed border-home-violet/30 bg-home-violet-soft p-4" data-testid="home-radar-locked">
              <Tile icon={<RadarIllustration name="radar" className="size-16 opacity-60" />} title="ASX Radar" tone="bg-card" footer="">
                <span className="flex items-center gap-2 font-bold text-home-violet"><Lock className="size-4 shrink-0" aria-hidden /> Opens at Analyst (Floor {access.radarFloor})</span>
                <span className="mt-1 block">Keep finishing your floor's tasks to unlock it.</span>
              </Tile>
            </div>
          ) : (
            <Link to="/radar" className={tileClass}>
              <Tile icon={<RadarIllustration name="radar" className="size-16" />} title="ASX Radar" tone="bg-tone-emerald-soft" footer="Scan the market →">
                Price and volume patterns across sectors and ETFs at the last close.
              </Tile>
            </Link>
          )}</li>
          {access.competition ? (
            <li><Link to={isTeacher ? "/teacherboard" : "/competition"} className={tileClass}>
              <Tile icon={icon(FLOOR_ICONS[7])} title={isTeacher ? "Teacherboard" : "Competition"} tone="bg-tone-amber-soft" footer={isTeacher ? "Open Teacherboard →" : "Open Competition →"}>
                {isTeacher ? "Class progress, student accounts and lessons." : "Your class challenge, enabled by your teacher."}
              </Tile>
            </Link></li>
          ) : null}
        </ul>
      </section>

      <RadarInformation
        key={cardCode ?? "none"}
        point={points.find((point) => point.code === cardCode)}
        open={Boolean(cardCode)}
        onOpenChange={(open) => { if (!open) setCardCode(null); }}
        onRotation={(ticker) => { setCardCode(null); void navigate({ to: "/radar", search: { ticker }, hash: "rotation-lens" }); }}
        initialSection="review"
        held={(state.holdings[cardCode ?? ""] ?? 0) > 0}
        saved={state.watchlist.includes(cardCode ?? "")}
        tradable={Boolean(cardItem)}
        ready={ready}
        currentSession
        source={cardCode && feed.data.items[cardCode] ? feed.source : "sample"}
        closeDate={feed.data.closeDate}
        quote={cardCode ? quotes[cardCode] : undefined}
        cash={state.cash}
        sinceBuy={undefined}
        onWatchlist={toggleWatch}
        onTrade={() => { setOrderCode(cardCode); setCardCode(null); }}
        comparisonPoints={points}
        quoteFor={(code: string) => quotes[code]}
      />
      <WatchlistOrderDialog item={orderItem} quote={orderItem ? quotes[orderItem.code] ?? null : null} prices={Object.fromEntries(WATCHLIST_ITEMS.map((item) => [item.code, quotes[item.code]?.price ?? 0]))} open={Boolean(orderItem)} onOpenChange={(open) => { if (!open) setOrderCode(null); }} />
    </div>
  );
}
