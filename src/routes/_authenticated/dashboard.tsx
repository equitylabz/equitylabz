import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Flame,
  LineChart,
  MessageCircleQuestion,
  Play,
  Radio,
  Star,
  Sunrise,
} from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { useMarketFeed, FEED_BASE_URL } from "@/hooks/use-market-feed";
import { pageHead } from "@/lib/head";
import { HOME_SANDBOX_RULES } from "@/lib/sandbox-rules";
import { INSTRUMENTS, money, quadrant, quote } from "@/lib/demo-market";
import { coreValue, totalValue, type DemoState } from "@/lib/demo-engine";
import { aestDate, pulseStreak, recordPulse } from "@/lib/foundation";
import { tierFor, TIERS } from "@/lib/tiers";
import { MODULES } from "@/lib/modules";
import {
  arrow,
  closeLabel,
  companyMovers,
  isIndexFeed,
  isPulseFeed,
  isSectorFeed,
  moverQuotes,
  sampleIndex,
  samplePulse,
  sampleSectors,
  signed,
  SAMPLE_MACRO,
  feedMoverQuotes,
} from "@/lib/market-feed";
import { useDemo } from "@/components/app/DemoProvider";
import { Button } from "@/components/ui/button";
import { allocationGap, completePortfolioFeed, holdingRows, isPortfolioFeed, portfolioMetrics, portfolioQuoteSource, samplePortfolioFeed, sourceLabel, type PortfolioFeed, type FeedSource } from "@/lib/portfolio";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () =>
    pageHead(
      "Get Started",
      "Your market morning: last close, today's challenge, the Equity Market Pulse and sandbox rules.",
    ),
  component: Home,
});

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-muted motion-reduce:animate-none ${className}`} />;
}
function SourceTag({ live, children }: { live: boolean; children: ReactNode }) {
  return (
    <span className="rounded-full border border-current/30 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide opacity-90">
      {live ? "● " : ""}
      {children}
    </span>
  );
}
function Move({ n, digits = 1, className = "" }: { n: number; digits?: number; className?: string }) {
  return (
    <span className={`font-mono ${className}`}>
      {arrow(n)} {signed(n, digits)}%
    </span>
  );
}
function useCountUp(target: number, run: boolean) {
  const [value, setValue] = useState(target);
  const done = useRef(false);
  useEffect(() => {
    if (!run || done.current) {
      setValue(target);
      return;
    }
    done.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setValue(target);
    const start = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 900);
      setValue(target * (0.96 + 0.04 * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, run]);
  return value;
}

function Home() {
  const account = useAccount();
  const { state, setState, ready, setActiveModule } = useDemo();
  const navigate = useNavigate();
  const [today, setToday] = useState("");
  const [hour, setHour] = useState(9);
  useEffect(() => {
    setToday(aestDate(new Date()));
    setHour(new Date(Date.now() + 10 * 3600000).getUTCHours());
  }, []);

  const day = state.day;
  const index = useMarketFeed("index", sampleIndex(day), isIndexFeed);
  const sectors = useMarketFeed("sectors", sampleSectors(day), isSectorFeed);
  const pulse = useMarketFeed("pulse", samplePulse(day), isPulseFeed);
  const market = useMarketFeed("portfolio", samplePortfolioFeed(day), isPortfolioFeed);
  const evidence = useMarketFeed("watchlist", sampleWatchlistFeed(day), isWatchlistFeed);
  const portfolioFeed = completePortfolioFeed(market.data, day);
  const live = index.source === "live";
  const sampleClose = closeLabel(day);
  const label = index.data.closeDate ?? (index.source !== "sample" && market.source !== "sample" ? market.data.closeDate : sampleClose.label);
  const weekday = label.split(" ")[0] ?? "Last";
  const closeLine = `${sourceLabel(index.source)} end-of-day close · ${label}`;

  const firstName = account.handle.split(/[\s_.]/)[0] || account.handle;
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const watch = [...new Set([...state.watchlist, ...Object.keys(state.holdings).filter((c) => (state.holdings[c] ?? 0) > 0)])];
  const watchMovers = feedMoverQuotes(watch, day, market.data.quotes, market.source);
  const [pulseOpen, setPulseOpen] = useState(true);
  const pulseRef = useRef<HTMLDivElement>(null);

  const openModule = (n: number) => {
    setActiveModule(n);
    void navigate({ to: "/equityed", search: { open: n } });
  };

  return (
    <div className="-mt-2 space-y-6">
      <Ticker day={day} watch={watch} index={index.data} indexSource={index.source} feed={market.data} source={market.source} ready={ready} />

      <header className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-2 rounded-full bg-home-teal-soft px-3 py-1 font-semibold text-home-teal">
          {live ? <Radio className="size-4" /> : <Clock className="size-4" />}
          {index.source === "sample" ? "Last close · sample data" : `${sourceLabel(index.source)} end-of-day feed`}
        </span>
        <span className="text-muted-foreground">{closeLine}</span>
      </header>

      <section aria-labelledby="greeting" className="space-y-2">
        <h1 id="greeting" className="text-3xl font-bold text-foreground sm:text-4xl">
          {greeting}, {firstName}. <span className="text-home-teal">Here's the market in 30 seconds.</span>
        </h1>
        <p className="text-base text-muted-foreground">
          Based on the displayed close · {label}. One read, one decision, then class.
        </p>
        {ready ? <XpLine state={state} today={today} /> : <Skeleton className="h-6 w-80" />}
      </section>

      {ready ? <Hero feed={index.data} live={live} weekday={weekday} /> : <Skeleton className="h-64" />}

      <div className="grid gap-4 md:grid-cols-2">
        {ready ? <PortfolioCard state={state} marketChange={index.data.change} feed={portfolioFeed} source={market.source} /> : <Skeleton className="h-64" />}
        {ready ? <ChallengeCard state={state} onStart={openModule} quotes={market.data.quotes} source={market.source} observations={evidence.data.items} /> : <Skeleton className="h-64" />}
      </div>

      <section aria-labelledby="ways-in">
        <h2 id="ways-in" className="mb-3 text-xl font-bold">Start here — four ways in</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <WayIn
            n={1}
            tone="teal"
            icon={BookOpen}
            title="Learn"
            onClick={() => openModule(1)}
            cta={`Start Module 1 — ${MODULES[0]?.title ?? "How the ASX & Capital Markets Work"} →`}
            body="Work through short 15-slide lessons that explain how the ASX, shares, ETFs and dividends actually work, starting with Module 1: How the ASX & Capital Markets Work. Each lesson builds one idea at a time in plain English and ends with a quick mastery check, so you know the idea has landed before you move on. It matters because you cannot judge a company you do not understand — knowledge comes before any trade."
          />
          <WayIn
            n={2}
            tone="amber"
            icon={LineChart}
            title="Practice"
            onClick={() => void navigate({ to: "/portfolio" })}
            cta="Open the simulation portfolio →"
            body="Use your $10,000 in virtual cash to build a watchlist, write a thesis, and buy and sell in the simulation portfolio, with every order filled at the next end-of-day price. The 20% single-company cap and thesis-before-trading are checked on every order; the 40% core ETF target stays a gentle reminder, not an order block. It matters because practising with virtual money lets you make mistakes, watch what they cost, and learn from them without risking a real dollar."
          />
          <WayIn
            n={3}
            tone="coral"
            icon={MessageCircleQuestion}
            title="Reflect"
            onClick={() => void navigate({ to: "/portfolio" })}
            cta="Review your activity →"
            body="After each decision, compare what you expected, what the sample market did, and what you would do differently next time. Your theses, reflections and mastery checks are kept as evidence of learning, so your progress is measured by your reasoning and not just your return. It matters because investors improve by reviewing their decisions — reflection is where a lucky trade becomes a real lesson."
          />
          <WayIn
            n={4}
            tone="violet"
            icon={Sunrise}
            title="Equity Market Pulse"
            expanded={pulseOpen}
            controls="market-pulse"
            onClick={() => {
              const next = !pulseOpen;
              setPulseOpen(next);
              if (next) requestAnimationFrame(() => pulseRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
            }}
            cta={pulseOpen ? "The last close's Pulse is open below ↓" : "Open the last close's Pulse ↓"}
            body="The last close, summarised the Market Vibe way — the index, the sectors, the big movers and why they moved. Teachers: open it at the start of class and walk the room through it in about three minutes, before anyone touches the simulation."
          />
        </div>
      </section>

      <div id="market-pulse" ref={pulseRef} hidden={!pulseOpen} className="scroll-mt-4">
        {ready ? (
          <PulsePanel
            pulse={pulse.data}
            live={pulse.source === "live"}
            label={pulse.data.closeDate ?? (pulse.source !== "sample" && market.source !== "sample" ? market.data.closeDate : sampleClose.label)}
            read={(state.pulseDays ?? []).includes(today)}
            onRead={() => today && setState((s) => ({ ...s, pulseDays: recordPulse(s.pulseDays ?? [], today) }))}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {ready ? (
          <Card title="Sectors — who led, who cooled" tag={sectors.source === "live" ? "● Sector feed" : "Sample close"}>
            <SectorRows label="Leading" lines={sectors.data.leading} />
            <SectorRows label="Cooling" lines={sectors.data.cooling} />
            <p className="mt-3 text-sm text-muted-foreground">
              {sectors.data.rising} of {sectors.data.total} {sectors.source === "sample" ? "sample " : ""}sectors rose. Which one would your thesis depend on?
            </p>
          </Card>
        ) : (
          <Skeleton className="h-56" />
        )}
        {ready ? (
          <Card title="On your watchlist" tag={`${sourceLabel(market.source)} · ${market.data.closeDate}`}>
            {watchMovers.length ? (
              <ul className="divide-y">
                {watchMovers.slice(0, 5).map((m) => (
                  <li key={m.code} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0">
                      <span className="font-mono font-bold">{m.code}</span>{" "}
                      <span className="truncate text-sm text-muted-foreground">{m.name}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="font-mono text-sm">{money(m.price)}</span>{" "}
                      <span className="text-[10px] text-muted-foreground">{sourceLabel(m.source)}</span>{" "}
                      <Move n={m.change} digits={2} className={m.change >= 0 ? "text-home-teal" : "text-home-coral"} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing saved yet. Add three companies to your watchlist — that's the Module 1 mission.
              </p>
            )}
            <Link to="/radar" className="mt-3 inline-flex min-h-12 items-center font-semibold text-home-teal underline-offset-4 hover:underline">
              Open ASX Radar →
            </Link>
            <p className="text-sm text-muted-foreground">See price vs volume, not just price.</p>
          </Card>
        ) : (
          <Skeleton className="h-56" />
        )}
      </div>

      <section aria-labelledby="sandbox" className="rounded-2xl border-2 border-home-navy/20 bg-card p-5 shadow-card sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="sandbox" className="text-xl font-bold">The Sandbox — simulation rules</h2>
          <span className="rounded-full bg-home-navy px-3 py-1 text-xs font-semibold text-home-on-navy">
            Same rules for every student, every school
          </span>
        </div>
        <p className="mt-2 text-muted-foreground">
          This is a practice market. The rules below are built into the app — they are what make the competition fair and the learning real.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {HOME_SANDBOX_RULES.map((r) => (
            <li key={r.title} className="flex gap-3 rounded-xl bg-home-teal-soft p-3">
              <Check className="mt-0.5 size-5 shrink-0 text-home-teal" aria-hidden />
              <span>
                <span className="block font-bold">{r.title}</span>
                <span className="text-sm text-muted-foreground">{r.body}</span>
              </span>
            </li>
          ))}
          <li className="flex gap-3 rounded-xl bg-home-amber-soft p-3 sm:col-span-2">
            <Star className="mt-0.5 size-5 shrink-0 text-home-amber-ink" aria-hidden />
            <span>
              <span className="block font-bold">Progress and mastery are what count</span>
              <span className="text-sm text-muted-foreground">
                The biggest return by itself does not win. Students are recognised for learning progress, sound reasoning and steady diversification — the habits of a real investor.
              </span>
            </span>
          </li>
        </ul>
      </section>

      <p className="pb-4 text-center text-xs text-muted-foreground">
        Practice money only · Factual summary only — not a recommendation or financial advice ·{" "}
        {FEED_BASE_URL ? "End-of-day market feed, sample close when unavailable" : "Sample end-of-day data"}
      </p>
    </div>
  );
}

function Ticker({ day, watch, index: idx, indexSource, feed, source, ready }: { day: number; watch: string[]; index: ReturnType<typeof sampleIndex>; indexSource: FeedSource; feed: PortfolioFeed; source: FeedSource; ready: boolean }) {
  const codes = watch.length ? watch : companyMovers(day).slice(0, 8).map((m) => m.code);
  const items = [
    `ASX 200 ${idx.level.toLocaleString("en-AU")} ${arrow(idx.change)} ${signed(idx.change, 2)}% · ${sourceLabel(indexSource)}`,
    ...feedMoverQuotes(codes, day, feed.quotes, source).map((m) => `${m.code} ${m.price.toFixed(2)} ${arrow(m.change)} ${signed(m.change, 2)}% · ${sourceLabel(m.source)}`),
    `Close ${feed.closeDate}`,
  ];
  if (!ready) return <Skeleton className="h-10 rounded-xl" />;
  const tickerColours = [
    "text-tone-violet", "text-tone-emerald", "text-tone-sky", "text-home-coral",
    "text-tone-amber", "text-primary-deep", "text-radar-pressure", "text-gold-foreground",
    "text-radar-consolidation", "text-foreground",
  ];
  return (
    <div aria-hidden className="overflow-hidden rounded-xl border bg-tone-violet-soft py-2.5 text-sm shadow-card">
      <div className="home-ticker-track flex w-max whitespace-pre font-mono font-semibold">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {items.map((item, index) => (
              <span key={index} className={`px-4 ${tickerColours[index % tickerColours.length]}`}>
                {item}<span className="pl-8 text-muted-foreground">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function XpLine({ state, today }: { state: DemoState; today: string }) {
  const xp = useAccount().xp;
  const { current, next, progress } = tierFor(xp);
  const level = TIERS.indexOf(current) + 1;
  const streak = today ? pulseStreak(state.pulseDays ?? [], today) : 0;
  return (
    <div className="home-fade-in flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <span className="font-semibold">
        ⭐ Level {level} · {current.name}
      </span>
      <span className="flex items-center gap-2">
        <span
          role="progressbar"
          aria-label={next ? `${xp} of ${next.minXp} XP to ${next.name}` : `${xp} XP, top level`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="h-2 w-32 overflow-hidden rounded-full bg-muted"
        >
          <span className="block h-full rounded-full bg-home-amber" style={{ width: `${progress * 100}%` }} />
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {next ? `${xp.toLocaleString("en-AU")} / ${next.minXp.toLocaleString("en-AU")} XP` : `${xp} XP`}
        </span>
      </span>
      <span className="inline-flex items-center gap-1">
        <Flame className="size-4 text-home-coral" aria-hidden />
        {streak > 0 ? `${streak}-day Pulse streak` : "Read today's Pulse to start a streak"}
      </span>
    </div>
  );
}

function Sparkline({ series, label }: { series: number[]; label: string }) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const pts = series
    .map((v, i) => `${(i / Math.max(1, series.length - 1)) * 200},${56 - ((v - min) / (max - min || 1)) * 48}`)
    .join(" ");
  return (
    <svg viewBox="0 0 200 60" className="h-16 w-full max-w-60" role="img" aria-label={label}>
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Hero({ feed, live, weekday }: { feed: ReturnType<typeof sampleIndex>; live: boolean; weekday: string }) {
  const level = useCountUp(feed.level, true);
  const up = feed.change >= 0;
  const context = feed.streak > 1 ? `${feed.streak} sessions in a row ${up ? "up" : "down"}` : up ? "Up on the session" : "Down on the session";
  return (
    <section aria-labelledby="hero" className="home-fade-in rounded-2xl bg-home-hero p-5 text-home-on-navy shadow-home-glow sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="hero" className="text-sm font-semibold uppercase tracking-wide text-home-on-navy-muted">
          ASX 200 · {weekday} close {live ? "" : "· sample"}
        </h2>
        <SourceTag live={live}>{live ? "Index feed" : "Sample index"}</SourceTag>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <p className="font-mono text-5xl font-bold text-home-up sm:text-6xl">
            {level.toLocaleString("en-AU", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </p>
          <p className={`mt-2 font-mono text-lg font-bold ${up ? "text-home-up" : "text-home-down"}`}>
            {arrow(feed.points)} {signed(feed.points)} ({signed(feed.change, 2)}%) <span className="font-sans font-semibold text-home-on-navy-muted">· {context}</span>
          </p>
        </div>
        <div className={up ? "text-home-up" : "text-home-down"}>
          <Sparkline series={feed.series} label={`ASX 200 last six sessions, from ${feed.series[0]} to ${feed.series[feed.series.length - 1]}`} />
        </div>
      </div>
      <p className="mt-4 max-w-3xl text-base text-home-on-navy-muted">{feed.story}</p>
    </section>
  );
}

function Card({ title, tag, children, className = "" }: { title: string; tag: string; children: ReactNode; className?: string }) {
  return (
    <section className={`home-fade-in rounded-2xl border bg-card p-5 shadow-card ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{title}</h2>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{tag}</span>
      </div>
      {children}
    </section>
  );
}

function prevValue(state: DemoState) {
  return (
    state.cash +
    Object.entries(state.holdings).reduce((s, [c, q]) => s + q * (quote(c, state.day - 1)?.price ?? 0), 0)
  );
}

function PortfolioCard({ state, marketChange, feed, source }: { state: DemoState; marketChange: number; feed: PortfolioFeed; source: FeedSource }) {
  const metrics = portfolioMetrics(state, feed);
  const total = metrics.value;
  const before = total - metrics.dayChange;
  const change = before ? ((total - before) / before) * 100 : 0;
  const invested = total - state.cash;
  const biggest = Object.entries(state.holdings)
    .filter(([c, q]) => q > 0 && !INSTRUMENTS.find((i) => i.code === c)?.etf)
    .map(([c, q]) => ({ code: c, value: q * (feed.quotes[c]?.price ?? 0) }))
    .sort((a, b) => b.value - a.value)[0];
  const biggestPct = biggest && total ? (biggest.value / total) * 100 : 0;
  const corePct = allocationGap(state, feed).percent;
  const cashPct = total ? (state.cash / total) * 100 : 100;
  const comparison =
    invested < 1
      ? "Nothing is invested yet, so your value didn't move. Holding cash is safe — and it's also a decision."
      : `Portfolio day change ${signed(change, 2)}%; index ${signed(marketChange, 2)}%. Cash is ${Math.round(cashPct)}%. Compare holdings and concentration before explaining the gap.`;
  return (
    <Card title="Your portfolio today" tag={`${holdingRows(state, feed).some(r => portfolioQuoteSource(feed, r.code, source) === "sample") ? "Includes SAMPLE" : sourceLabel(source)} · practice money`}>
      <p className="font-mono text-3xl font-bold">{money(total)}</p>
      <p className="mt-1 text-sm">
        {invested < 1 ? "$10,000 virtual cash — not yet invested" : <>Today <Move n={change} digits={2} className={change >= 0 ? "text-home-teal" : "text-home-coral"} /></>}
      </p>
      <p className="mt-3 text-sm text-muted-foreground">{comparison}</p>
      <ul className="mt-3 space-y-2 text-sm">
        <Guard ok={biggestPct <= 20} text={`Biggest holding${biggest ? ` (${biggest.code})` : ""} — ${Math.round(biggestPct)}%`} status={biggestPct <= 20 ? "under 20% cap" : "over 20% cap"} />
        <Guard ok={corePct >= 40} text={`Core ETFs — ${Math.round(corePct)}%`} status={corePct >= 40 ? "above 40% target" : "below 40% target"} />
      </ul>
      <Button asChild className="mt-4 min-h-12 bg-home-teal text-home-on-navy hover:bg-home-teal/90">
        <Link to="/portfolio">Open my portfolio</Link>
      </Button>
    </Card>
  );
}
function Guard({ ok, text, status }: { ok: boolean; text: string; status: string }) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2">
      <span>{text}</span>
      <span className={`shrink-0 font-semibold ${ok ? "text-home-teal" : "text-home-amber-ink"}`}>
        {ok ? "✓" : "!"} {status}
      </span>
    </li>
  );
}

function challengeFor(state: DemoState, quotes: PortfolioFeed["quotes"], source: FeedSource, observations: ReturnType<typeof sampleWatchlistFeed>["items"]) {
  const saved = [...new Set([...state.watchlist, ...Object.keys(state.holdings)])];
  if (!saved.length && !state.orders.length)
    return {
      module: 1,
      headline: "New here? Find out what actually happens when you buy a share on the ASX.",
      support: "Read slides 1–5 of Module 1, then pass its mastery check. Passing counts toward Module 1 mastery.",
    };
  const mover = feedMoverQuotes(saved.length ? saved : companyMovers(state.day).map((m) => m.code), state.day, quotes, source)[0];
  if (!mover) return { module: 1, headline: "Start with Module 1.", support: "" };
  const q = quote(mover.code, state.day);
  const current = observations[mover.code];
  const quad = current ? quadrant(current.change, current.relativeVolume) : q ? quadrant(q.change, q.volume) : "";
  const module = quad.includes("Selling") ? 6 : quad.includes("Consolidation") ? 4 : 5;
  return {
    module,
    headline: `${mover.code} moved ${signed(mover.change, 2)}% at the displayed close (${sourceLabel(mover.source)}). What evidence could explain the move?`,
    support: `Read the lesson, then decide: hold your thesis, or change it — in writing. Passing the mastery check counts toward Module ${module} mastery.`,
  };
}

function ChallengeCard({ state, onStart, quotes, source, observations }: { state: DemoState; onStart: (n: number) => void; quotes: PortfolioFeed["quotes"]; source: FeedSource; observations: ReturnType<typeof sampleWatchlistFeed>["items"] }) {
  const c = challengeFor(state, quotes, source, observations);
  const passed = (state.scores[String(c.module)] ?? 0) >= 2;
  return (
    <section className="home-fade-in flex h-full flex-col rounded-2xl border-2 border-primary/40 bg-card p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-wide text-primary">
        Today's challenge · 5 minutes · {passed ? "mastery already banked" : "+100 XP on passing"}
      </p>
      <h2 className="mt-2 text-lg font-bold">{c.headline}</h2>
      <p className="mt-2 mb-4 text-sm text-muted-foreground">{c.support}</p>
      <Button className="mt-auto min-h-12 self-start bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => onStart(c.module)}>
        <Play className="size-4" /> Start today's challenge
      </Button>
    </section>
  );
}

const TONES = {
  teal: "bg-home-teal-soft text-home-teal",
  amber: "bg-home-amber-soft text-home-amber-ink",
  coral: "bg-home-coral-soft text-home-coral",
  violet: "bg-home-violet-soft text-home-violet",
} as const;
function WayIn(p: {
  n: number;
  tone: keyof typeof TONES;
  icon: typeof BookOpen;
  title: string;
  body: string;
  cta: string;
  onClick: () => void;
  expanded?: boolean;
  controls?: string;
}) {
  return (
    <button
      type="button"
      onClick={p.onClick}
      aria-expanded={p.expanded}
      aria-controls={p.controls}
      className="group flex h-full flex-col rounded-2xl border bg-card p-5 text-left shadow-card transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      <span className="flex items-center gap-3">
        <span className={`grid size-10 place-items-center rounded-xl font-mono font-bold ${TONES[p.tone]}`}>{p.n}</span>
        <p.icon className={`size-5 ${TONES[p.tone].split(" ")[1]}`} aria-hidden />
        <span className="text-lg font-bold">{p.title}</span>
      </span>
      <span className="mt-3 block text-base text-muted-foreground">{p.body}</span>
      <span className={`mt-auto inline-flex items-center gap-1 pt-4 font-semibold ${TONES[p.tone].split(" ")[1]}`}>
        {p.cta}
        {p.expanded !== undefined ? <ChevronDown className={`size-4 ${p.expanded ? "rotate-180" : ""}`} /> : null}
      </span>
    </button>
  );
}

function SectorRows({ label, lines }: { label: string; lines: { name: string; change: number }[] }) {
  return (
    <div className="mt-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {lines.map((l) => (
          <li key={l.name} className={`rounded-full px-3 py-1 text-sm font-semibold ${l.change >= 0 ? TONES.teal : TONES.coral}`}>
            {l.name} <Move n={l.change} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function PulsePanel({ pulse, live, label, read, onRead }: { pulse: ReturnType<typeof samplePulse>; live: boolean; label: string; read: boolean; onRead: () => void }) {
  const box = "rounded-xl bg-home-navy-2 p-4";
  return (
    <section aria-labelledby="pulse-title" className="home-fade-in rounded-2xl bg-home-hero p-5 text-home-on-navy shadow-home-glow sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pulse-title" className="text-xl font-bold">Equity Market Pulse — {label} close</h2>
        <span className="flex gap-2">
          <span className="rounded-full bg-home-amber px-3 py-1 text-sm font-bold text-home-navy">Vibe {pulse.vibe} / 10</span>
          <SourceTag live={live}>{live ? "Nightly close feed" : "Sample briefing"}</SourceTag>
        </span>
      </div>
      <p className="mt-2 text-home-on-navy-muted">{pulse.intro}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className={box}><h3 className="font-bold text-home-amber">1 · The Close</h3><p className="mt-1 text-sm">{pulse.close}</p></div>
        <div className={box}><h3 className="font-bold text-home-amber">2 · Sector Rotation</h3><p className="mt-1 text-sm">{pulse.rotation}</p></div>
        <div className={box}>
          <h3 className="font-bold text-home-amber">3 · Price & volume observations</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{pulse.drivers.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
        <div className={box}><h3 className="font-bold text-home-amber">4 · The Wider Screen</h3><p className="mt-1 text-sm">{pulse.wider}</p></div>
      </div>
      <div className="mt-4 rounded-xl border border-home-on-navy/20 p-4">
        <h3 className="font-bold">Teacher walk-through — 2 to 3 minutes, before the simulation starts</h3>
        <ol className="mt-2 space-y-2 text-sm">
          <li><strong>1) Read the Close aloud (30 sec)</strong> — the index move, the streak, the Vibe score.</li>
          <li><strong>2) Tell the one big story (60 sec)</strong> — {pulse.bigStory}</li>
          <li>
            <strong>3) Ask the class (60 sec)</strong>
            <ol className="mt-1 list-decimal space-y-1 pl-5">{pulse.questions.map((q) => <li key={q}>{q}</li>)}</ol>
          </li>
        </ol>
      </div>
      <p className="mt-4 text-sm"><strong>What to watch in the simulation today:</strong> {pulse.watch}</p>
      <Button variant="secondary" className="mt-4 min-h-12" disabled={read} onClick={onRead}>
        <Check className="size-4" /> {read ? "Pulse read today — streak counted" : "I've read today's Pulse"}
      </Button>
    </section>
  );
}
