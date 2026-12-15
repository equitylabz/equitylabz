import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Clock } from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { useMarketFeed, FEED_BASE_URL } from "@/hooks/use-market-feed";
import { pageHead } from "@/lib/head";
import { HOME_SANDBOX_RULES } from "@/lib/sandbox-rules";
import { money } from "@/lib/demo-market";
import { aestDate, pulseStreak, recordPulse } from "@/lib/foundation";
import { useTower } from "@/hooks/use-tower";
import type { FloorId } from "@/lib/equity-tower";
import { JourneyCard, NextFloorChecklist, NextStepCard, StarterPicker, TowerGraphic } from "@/components/app/EquityTower";
import { CompareCompanies, ExplainMove, GuardrailMeter, PromotionBanner, WeeklyReview, YourMovers } from "@/components/app/TowerStages";
import { AccessCard, DoItNowCard, FloorGuideCard, WelcomeCard, XpBadgesCard } from "@/components/app/TowerJourney";
import { nextStep, towerStage, type TowerTarget } from "@/lib/tower-steps";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import {
  arrow,
  closeLabel,
  isIndexFeed,
  isPulseFeed,
  isSectorFeed,
  sampleIndex,
  samplePulse,
  sampleSectors,
  signed,
} from "@/lib/market-feed";
import { useDemo } from "@/components/app/DemoProvider";
import { Button } from "@/components/ui/button";
import { completePortfolioFeed, isPortfolioFeed, portfolioMetrics, samplePortfolioFeed, sourceLabel } from "@/lib/portfolio";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () =>
    pageHead(
      "Get Started",
      "Climb the Equity Tower, complete your next learning task and read the latest end-of-day Market Pulse.",
    ),
  component: Home,
});

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-muted motion-reduce:animate-none ${className}`} />;
}
function SourceTag({ live, children }: { live: boolean; children: ReactNode }) {
  return (
    <span className="rounded-full border border-current/30 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide opacity-90">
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

function scrollToPanel(id: string) {
  window.setTimeout(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, 50);
}

function Home() {
  const account = useAccount();
  const { state, setState, ready } = useDemo();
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
  const portfolioFeed = completePortfolioFeed(market.data, day);
  const live = index.source === "live";
  const sampleClose = closeLabel(day);
  const label = index.data.closeDate ?? (index.source !== "sample" && market.source !== "sample" ? market.data.closeDate : sampleClose.label);
  const weekday = label.split(" ")[0] ?? "Last";
  const closeLine = `${sourceLabel(index.source)} end-of-day close · ${label}`;

  const firstName = account.handle.split(/[\s_.]/)[0] || account.handle;
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const tower = useTower();
  const [stage0, setStage0] = useState(false);
  const [openFloor, setOpenFloor] = useState<FloorId | null>(null);
  const [marketOpen, setMarketOpen] = useState(false);
  const [task, setTask] = useState<"compare" | "explain" | "review" | null>(null);
  const [taskDismissed, setTaskDismissed] = useState(false);
  const metrics = portfolioMetrics(state, portfolioFeed);
  const closeTag = index.source === "sample" ? `Close · ${label} · sample` : `Close · ${label}`;
  const streak = today ? pulseStreak(state.pulseDays ?? [], today) : 0;
  const marketVisible = tower.status.floor.id > 1 || marketOpen;
  const stage = towerStage(tower.status.floor.id);
  const journeyReady = ready && !tower.loading;
  const currentStep = tower.evidence ? nextStep(tower.status.next?.id ?? null, tower.evidence, tower.status.xpToNext) : null;
  const stage0Open = stage0 || currentStep?.target === "stage0";
  const activeTask = task ?? (!taskDismissed && (currentStep?.target === "compare" || currentStep?.target === "explain" || currentStep?.target === "review") ? currentStep.target : null);
  const inspectedFloor = openFloor ?? tower.status.next?.id ?? tower.status.floor.id;
  const onTarget = (t: TowerTarget) => {
    if (t === "stage0") return showStage0();
    if (t === "pulse") return showPulse();
    setTask(t);
    setTaskDismissed(false);
    setOpenFloor(null);
    scrollToPanel(`task-${t}`);
  };

  const showStage0 = () => {
    setStage0(true);
    setOpenFloor(null);
    scrollToPanel("starter-picker");
  };
  const showPulse = () => {
    setMarketOpen(true);
    setOpenFloor(null);
    scrollToPanel("market-pulse");
  };
  const inspectFloor = (floor: FloorId) => {
    setOpenFloor(floor);
    scrollToPanel("floor-inspection");
  };

  return (
    <div className="-mt-2 flex flex-col gap-8">
      {journeyReady ? (
        <section aria-label="Your progress" className="hidden gap-3 rounded-2xl border bg-card p-5 shadow-card sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{greeting}, {firstName}</p>
            <h1 className="truncate font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{tower.status.floor.name}<span className="text-muted-foreground"> · Floor {tower.status.floor.id}</span></h1>
            <p className="mt-1 text-sm font-semibold tabular-nums">★ {tower.status.xp.toLocaleString("en-AU")} XP<span className="font-normal text-muted-foreground"> · {tower.status.next ? `${tower.status.xpToNext.toLocaleString("en-AU")} XP to ${tower.status.next.name}` : "Top floor"}</span></p>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-sm sm:flex sm:gap-6">
            <div><dt className="text-muted-foreground">Practice value</dt><dd className="font-mono font-bold">{money(metrics.value)}</dd></div>
            <div><dt className="text-muted-foreground">Cash</dt><dd className="font-mono font-bold">{money(state.cash)}</dd></div>
            <div><dt className="text-muted-foreground">Watchlist</dt><dd className="font-mono font-bold">{state.watchlist.length}</dd></div>
          </dl>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary sm:col-span-2"><Clock className="size-4" aria-hidden /> {closeTag}</span>
        </section>
      ) : <Skeleton className="h-40" />}

      {journeyReady ? <>
        <WelcomeCard name={firstName} status={tower.status} evidence={tower.evidence} />
        <PromotionBanner userId={account.userId} floor={tower.status.floor.id} />
        <AccessCard name={firstName} status={tower.status} evidence={tower.evidence} />
        <TowerGraphic status={tower.status} evidence={tower.evidence} openFloor={openFloor} onOpenFloor={(floor) => floor ? inspectFloor(floor) : setOpenFloor(null)} />
        <NextFloorChecklist status={tower.status} evidence={tower.evidence} floor={inspectedFloor} reveal={openFloor !== null} onTarget={onTarget} />
        <NextStepCard status={tower.status} evidence={tower.evidence} onTarget={onTarget} />

        {stage0Open ? <StarterPicker onDone={() => setStage0(false)} /> : activeTask === "compare" ? <CompareCompanies onClose={() => { setTask(null); setTaskDismissed(true); }} /> : activeTask === "explain" ? <ExplainMove onClose={() => { setTask(null); setTaskDismissed(true); }} /> : activeTask === "review" ? <WeeklyReview evidence={tower.evidence} onClose={() => { setTask(null); setTaskDismissed(true); }} /> : (
          <DoItNowCard status={tower.status} evidence={tower.evidence} onTarget={onTarget}>
            {stage >= 2 ? <div className="mt-5"><GuardrailMeter evidence={tower.evidence} /></div> : null}
          </DoItNowCard>
        )}

        <XpBadgesCard status={tower.status} evidence={tower.evidence} />
        <FloorGuideCard status={tower.status} onInspect={inspectFloor} />

        <JourneyCard step={9} icon={WATCHLIST_ICONS["rules"]!} title="Today's market + Sandbox" instruction="Finish your learning task first, then read the close and check the simulation rules.">
          {stage === 3 ? <div className="mb-5"><YourMovers /></div> : null}
          <div className="rounded-2xl border bg-card">
            <button type="button" aria-expanded={marketVisible} aria-controls="today-market-content" onClick={() => setMarketOpen((open) => !open)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl p-4 text-left focus-visible:outline-2 focus-visible:outline-ring">
              <span className="min-w-0 flex-1">
                <h3 id="today-market" className="font-display text-xl font-extrabold tracking-tight">Today's market</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{tower.status.floor.id === 1 ? "ASX 200, sectors and the Pulse · open when you are ready" : `${closeLine} · ${streak > 0 ? `${streak}-day Pulse streak` : "Read the Pulse to start a streak"}`}</p>
              </span>
              <ChevronDown className={`size-5 shrink-0 transition-transform motion-reduce:transition-none ${marketVisible ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {marketVisible ? (
              <div id="today-market-content" className="space-y-4 p-4 pt-0">
                <Hero feed={index.data} live={live} weekday={weekday} />
                <Card title="Sectors — who led, who cooled" tag={sectors.source === "sample" ? "Sample close" : `Close · ${label}`}>
                  <SectorRows label="Leading" lines={sectors.data.leading} />
                  <SectorRows label="Cooling" lines={sectors.data.cooling} />
                  <p className="mt-3 text-sm text-muted-foreground">{sectors.data.rising} of {sectors.data.total} {sectors.source === "sample" ? "sample " : ""}sectors rose. Which one would your thesis depend on?</p>
                </Card>
                <PulsePanel intelligence={null} pulse={pulse.data} live={pulse.source === "live"} label={pulse.data.closeDate ?? (pulse.source !== "sample" && market.source !== "sample" ? market.data.closeDate : sampleClose.label)} read={(state.pulseDays ?? []).includes(today)} onRead={() => today && setState((s) => ({ ...s, pulseDays: recordPulse(s.pulseDays ?? [], today) }))} />
              </div>
            ) : null}
          </div>
          <details className="mt-4 rounded-2xl border bg-card p-4">
            <summary className="min-h-11 cursor-pointer font-display text-lg font-extrabold tracking-tight">The Sandbox — simulation rules</summary>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {HOME_SANDBOX_RULES.map((r) => <li key={r.title} className="flex gap-3 rounded-xl bg-secondary p-3"><Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /><span><span className="block font-bold">{r.title}</span><span className="text-sm text-muted-foreground">{r.body}</span></span></li>)}
            </ul>
          </details>
        </JourneyCard>
      </> : <div className="space-y-8"><Skeleton className="h-64" /><Skeleton className="h-64" /><Skeleton className="h-[40rem]" /></div>}

      <p className="pb-4 text-center text-xs text-muted-foreground">Practice money only · General information only — not financial advice · {FEED_BASE_URL ? "End-of-day market feed, sample close when unavailable" : "Sample end-of-day data"}</p>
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
    <section aria-labelledby="hero" className="home-fade-in rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="hero" className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          ASX 200 · {weekday} close {live ? "" : "· sample"}
        </h2>
        <SourceTag live={live}>{live ? "Index feed" : "Sample index"}</SourceTag>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <p className="font-mono text-5xl font-bold text-primary sm:text-6xl">
            {level.toLocaleString("en-AU", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </p>
          <p className={`mt-2 font-mono text-lg font-bold ${up ? "text-primary" : "text-destructive"}`}>
            {arrow(feed.points)} {signed(feed.points)} ({signed(feed.change, 2)}%) <span className="font-sans font-semibold text-muted-foreground">· {context}</span>
          </p>
        </div>
        <div className={up ? "text-primary" : "text-destructive"}>
          <Sparkline series={feed.series} label={`ASX 200 last six sessions, from ${feed.series[0]} to ${feed.series[feed.series.length - 1]}`} />
        </div>
      </div>
      <p className="mt-4 max-w-3xl text-base text-muted-foreground">{feed.story}</p>
    </section>
  );
}

function Card({ title, tag, children, className = "" }: { title: string; tag: string; children: ReactNode; className?: string }) {
  return (
    <section className={`home-fade-in rounded-2xl border bg-card p-5 shadow-card ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-extrabold tracking-tight">{title}</h2>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tag}</span>
      </div>
      {children}
    </section>
  );
}

const TONES = {
  teal: "bg-secondary text-primary",
  amber: "bg-gold-soft text-gold-foreground",
  coral: "bg-home-coral-soft text-home-coral",
  violet: "bg-home-violet-soft text-home-violet",
} as const;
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

function PulsePanel({ pulse, live, label, read, onRead, intelligence }: { intelligence: ReactNode; pulse: ReturnType<typeof samplePulse>; live: boolean; label: string; read: boolean; onRead: () => void }) {
  const box = "rounded-xl bg-home-navy-2 p-3";
  return (
    <section id="market-pulse" aria-labelledby="pulse-title" className="home-fade-in scroll-mt-6 rounded-2xl bg-home-hero p-4 text-home-on-navy shadow-home-glow sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pulse-title" className="font-display text-lg font-extrabold tracking-tight">Equity Market Pulse — {label} close</h2>
        <span className="flex flex-wrap gap-2">
          <span className="rounded-full bg-home-amber px-3 py-1 text-xs font-bold text-home-navy">Vibe {pulse.vibe} / 10</span>
          <SourceTag live={live}>{live ? "Nightly close feed" : "Sample briefing"}</SourceTag>
        </span>
      </div>
      <p className="mt-2 text-sm text-home-on-navy-muted">{pulse.intro}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className={box}><h3 className="font-bold text-home-amber">1 · The Close</h3><p className="mt-1 text-sm">{pulse.close}</p></div>
        <div className={box}><h3 className="font-bold text-home-amber">2 · Sector Rotation</h3><p className="mt-1 text-sm">{pulse.rotation}</p></div>
        <div className={box}>
          <h3 className="font-bold text-home-amber">3 · Price & volume observations</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{pulse.drivers.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
        <div className={box}><h3 className="font-bold text-home-amber">4 · The Wider Screen</h3><p className="mt-1 text-sm">{pulse.wider}</p></div>
      </div>
      <div className="mt-3">{intelligence}</div>
      <details className="mt-3 rounded-xl border border-home-on-navy/20 p-3">
        <summary className="min-h-11 cursor-pointer font-bold">Teacher walk-through — 2 to 3 minutes</summary>
        <ol className="mt-2 space-y-2 text-sm">
          <li><strong>1) Read the Close aloud (30 sec)</strong> — the index move, the streak, the Vibe score.</li>
          <li><strong>2) Tell the one big story (60 sec)</strong> — {pulse.bigStory}</li>
          <li>
            <strong>3) Ask the class (60 sec)</strong>
            <ol className="mt-1 list-decimal space-y-1 pl-5">{pulse.questions.map((q) => <li key={q}>{q}</li>)}</ol>
          </li>
        </ol>
      </details>
      <p className="mt-3 text-sm"><strong>What to watch in the simulation today:</strong> {pulse.watch}</p>
      <Button variant="secondary" className="mt-3 min-h-12" disabled={read} onClick={onRead}>
        <Check className="size-4" /> {read ? "Pulse read today — streak counted" : "I've read today's Pulse"}
      </Button>
    </section>
  );
}
