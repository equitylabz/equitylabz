import { CalendarClock, MessageCircleQuestion, Newspaper, Radio } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { useMarketFeed } from "@/hooks/use-market-feed";
import {
  closeLabel,
  isIndexFeed,
  isPulseFeed,
  isSectorFeed,
  sampleIndex,
  samplePulse,
  sampleSectors,
  signed,
} from "@/lib/market-feed";
import { quote, money } from "@/lib/demo-market";
import { Button } from "@/components/ui/button";

export const COACH_LAST_CLOSE = { date: "Thu 3 Dec 2026", level: 9121.6, change: 0.61 };

export function CoachBriefing() {
  const { state, requestCoach } = useDemo();
  const indexFeed = useMarketFeed("index", sampleIndex(state.day), isIndexFeed);
  const sectorFeed = useMarketFeed("sectors", sampleSectors(state.day), isSectorFeed);
  const pulseFeed = useMarketFeed("pulse", samplePulse(state.day), isPulseFeed);
  const loading = indexFeed.loading || sectorFeed.loading || pulseFeed.loading;
  if (loading) {
    return (
      <div role="status" className="space-y-4 py-4" aria-label="Loading market briefing">
        <div className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <div className="h-40 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <span className="sr-only">Loading the latest market briefing…</span>
      </div>
    );
  }
  const fallback = indexFeed.source === "sample";
  const index = fallback ? COACH_LAST_CLOSE : indexFeed.data;
  const source = fallback ? "LAST CLOSE" : indexFeed.source.toUpperCase();
  const closeDate = fallback ? COACH_LAST_CLOSE.date : indexFeed.source === "cached" ? "Last saved feed close" : closeLabel(state.day).label;
  const leading = sectorFeed.data.leading.slice(0, 2);
  const lagging = sectorFeed.data.cooling.slice(0, 2);
  const connectedStories = pulseFeed.source !== "sample";
  return (
    <div className="space-y-5 py-4">
      <section className="rounded-2xl bg-home-hero p-5 text-home-on-navy shadow-home-glow">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-home-up">Today’s briefing</p>
            <h2 className="mt-1 text-2xl font-bold">Notice before you explain</h2>
          </div>
          <span className="rounded-full border border-home-up/40 px-3 py-1 text-xs font-bold text-home-up">{source}</span>
        </div>
        <p className="mt-4 text-3xl font-bold tabular-nums">ASX 200 · {index.level.toLocaleString("en-AU")}</p>
        <p className="mt-1 text-home-on-navy-muted">{signed(index.change, 2)}% · {closeDate}</p>
        <p className="mt-4 text-sm leading-relaxed">
          The index {index.change >= 0 ? "rose" : "fell"} {Math.abs(index.change).toFixed(2)}%. This is one market observation, not a reason for any company’s move or a prediction about the next close.
        </p>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h3 className="flex items-center gap-2 font-bold"><Radio className="size-5 text-tone-emerald" />Sector rotation</h3>
        <p className="mt-1 text-xs text-muted-foreground">{sectorFeed.source === "sample" ? "SAMPLE classroom comparison · not observations from the supplied last close" : `${sectorFeed.source.toUpperCase()} feed observations`}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-tone-emerald-soft p-4"><p className="text-xs font-bold uppercase text-tone-emerald">Leading in this dataset</p>{leading.map((sector) => <p key={sector.name} className="mt-2 flex justify-between gap-3 text-sm"><span>{sector.name}</span><strong>{signed(sector.change)}%</strong></p>)}</div>
          <div className="rounded-lg bg-tone-amber-soft p-4"><p className="text-xs font-bold uppercase text-tone-amber">Lagging in this dataset</p>{lagging.map((sector) => <p key={sector.name} className="mt-2 flex justify-between gap-3 text-sm"><span>{sector.name}</span><strong>{signed(sector.change)}%</strong></p>)}</div>
        </div>
        <p className="mt-4 text-sm leading-relaxed">Sector averages can hide different company movements. Rotation describes where activity is concentrated; it does not explain causation by itself.</p>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h3 className="flex items-center gap-2 font-bold"><Newspaper className="size-5 text-tone-sky" />Company stories</h3>
        {connectedStories ? (
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">{pulseFeed.data.drivers.map((story) => <li key={story}>{story}</li>)}</ul>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">No verified company-news feed is connected. We will not invent headlines or infer a story from price and volume alone.</p>
        )}
        <div className="mt-4 rounded-lg bg-tone-violet-soft p-4">
          <p className="flex gap-2 text-sm font-semibold text-tone-violet"><MessageCircleQuestion className="size-5 shrink-0" />Which sector comparison would you investigate first, and what evidence would you need?</p>
          <Button className="mt-3" variant="outline" size="sm" onClick={() => requestCoach("Explain price and relative volume", 5)}>Discuss with your coach</Button>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h3 className="flex items-center gap-2 font-bold"><CalendarClock className="size-5 text-tone-violet" />What to watch</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">No verified earnings or announcement calendar is connected yet. Prepare questions without assuming what future news will say.</p>
        <ul className="mt-3 space-y-3">
          {[...new Set([...Object.keys(state.holdings), ...state.watchlist])].slice(0, 6).map((code) => {
            const instrument = quote(code, state.day);
            return <li key={code} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-sm last:border-0"><span><strong>{code}</strong> · {instrument ? `${money(instrument.price)} SAMPLE · RVOL ${instrument.volume.toFixed(2)}×` : "Choose this instrument in the workshop"}</span><span className="text-xs text-muted-foreground">What company evidence would you check before the next close?</span></li>;
          })}
          {!state.watchlist.length && !Object.keys(state.holdings).length ? <li className="text-sm text-muted-foreground">Add a company or ETF to your watchlist to create a focused review question.</li> : null}
        </ul>
      </section>
    </div>
  );
}
