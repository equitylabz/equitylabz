import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Clock } from "lucide-react";
import { useAccount } from "@/hooks/use-account";
import { useMarketFeed, FEED_BASE_URL } from "@/hooks/use-market-feed";
import { pageHead } from "@/lib/head";
import { HOME_SANDBOX_RULES } from "@/lib/sandbox-rules";
import { money } from "@/lib/demo-market";
import { aestDate, pulseStreak, recordPulse } from "@/lib/foundation";
import { useTower } from "@/hooks/use-tower";
import { NextFloorChecklist, NextStepCard, StarterPicker, TowerGraphic } from "@/components/app/EquityTower";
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
      "Your market morning: last close, your portfolio alerts, the Equity Market Pulse and sandbox rules.",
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
  const stage0Open = stage0 || (!!tower.evidence && tower.status.floor.id === 1 && tower.evidence.watchlistReasons === 0);
  const metrics = portfolioMetrics(state, portfolioFeed);
  const closeTag = index.source === "sample" ? `Close · ${label} · sample` : `Close · ${label}`;
  const streak = today ? pulseStreak(state.pulseDays ?? [], today) : 0;

  return (
    <div className="-mt-2 space-y-10">
      <section aria-label="Your progress" className="grid gap-3 rounded-[2rem] border bg-card p-5 shadow-card sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{greeting}, {firstName}</p>
          <h1 className="truncate text-2xl font-bold sm:text-3xl">{tower.status.floor.name}<span className="text-muted-foreground"> · Floor {tower.status.floor.id}</span></h1>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            ★ {tower.status.xp.toLocaleString("en-AU")} XP
            <span className="font-normal text-muted-foreground"> · {tower.status.next ? `${tower.status.xpToNext.toLocaleString("en-AU")} XP to ${tower.status.next.name}` : "Top floor"}</span>
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-sm sm:flex sm:gap-6">
          <div><dt className="text-muted-foreground">Practice value</dt><dd className="font-mono font-bold">{money(metrics.value)}</dd></div>
          <div><dt className="text-muted-foreground">Cash</dt><dd className="font-mono font-bold">{money(state.cash)}</dd></div>
          <div><dt className="text-muted-foreground">Watchlist</dt><dd className="font-mono font-bold">{state.watchlist.length}</dd></div>
        </dl>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-home-teal-soft px-3 py-1 text-sm font-semibold text-home-teal sm:col-span-2">
          <Clock className="size-4" aria-hidden /> {closeTag}
        </span>
      </section>

      {ready ? <TowerGraphic status={tower.status} evidence={tower.evidence} /> : <Skeleton className="h-[40rem]" />}
      {ready ? <NextStepCard status={tower.status} evidence={tower.evidence} onStage0={() => setStage0(true)} /> : null}
      {ready && stage0Open ? <StarterPicker onDone={() => setStage0(false)} /> : null}
      {ready ? <NextFloorChecklist status={tower.status} evidence={tower.evidence} /> : null}

      <section aria-labelledby="today-market" className="space-y-4">
        <div>
          <h2 id="today-market" className="text-xl font-bold">Today's market</h2>
          <p className="text-sm text-muted-foreground">{closeLine} · {streak > 0 ? `${streak}-day Pulse streak` : "Read the Pulse to start a streak"}</p>
        </div>
        {ready ? <Hero feed={index.data} live={live} weekday={weekday} /> : <Skeleton className="h-48" />}
        {ready ? (
          <Card title="Sectors — who led, who cooled" tag={sectors.source === "sample" ? "Sample close" : `Close · ${label}`}>
            <SectorRows label="Leading" lines={sectors.data.leading} />
            <SectorRows label="Cooling" lines={sectors.data.cooling} />
            <p className="mt-3 text-sm text-muted-foreground">
              {sectors.data.rising} of {sectors.data.total} {sectors.source === "sample" ? "sample " : ""}sectors rose. Which one would your thesis depend on?
            </p>
          </Card>
        ) : null}
        {ready ? (
          <PulsePanel
            intelligence={null}
            pulse={pulse.data}
            live={pulse.source === "live"}
            label={pulse.data.closeDate ?? (pulse.source !== "sample" && market.source !== "sample" ? market.data.closeDate : sampleClose.label)}
            read={(state.pulseDays ?? []).includes(today)}
            onRead={() => today && setState((s) => ({ ...s, pulseDays: recordPulse(s.pulseDays ?? [], today) }))}
          />
        ) : null}
      </section>

      <details className="rounded-2xl border bg-card p-5 shadow-card">
        <summary className="min-h-11 cursor-pointer text-lg font-bold">The Sandbox — simulation rules</summary>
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
        </ul>
      </details>

      <p className="pb-4 text-center text-xs text-muted-foreground">
        Practice money only · General information only — not financial advice ·{" "}
        {FEED_BASE_URL ? "End-of-day market feed, sample close when unavailable" : "Sample end-of-day data"}
      </p>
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

const TONES = {
  teal: "bg-home-teal-soft text-home-teal",
  amber: "bg-home-amber-soft text-home-amber-ink",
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
      <div className="mt-4">{intelligence}</div>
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
