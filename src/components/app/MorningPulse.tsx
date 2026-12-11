import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Sunrise, BookOpen, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./DemoProvider";
import { quadrant, quote, sessionLabel } from "@/lib/demo-market";
import { aestDate, recordPulse } from "@/lib/foundation";
import { termForDate } from "@/lib/economic-terms";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { isPulseFeed, samplePulse } from "@/lib/market-feed";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";
import { TickerIntelligenceCards } from "./TickerIntelligenceCards";
import { sourceLabel } from "@/lib/portfolio";

export function MorningPulse() {
  const { state, setState, ready } = useDemo();
  const pulse = useMarketFeed("pulse", samplePulse(state.day), isPulseFeed);
  const watchlist = useMarketFeed("watchlist", sampleWatchlistFeed(state.day), isWatchlistFeed);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(aestDate(new Date()));
  }, []);
  const term = termForDate(new Date(`${today || "2026-12-02"}T00:00:00Z`));
  const [open, setOpen] = useState(true);
  const [termOpen, setTermOpen] = useState(false);
  const held = Object.entries(state.holdings)
    .filter(([, n]) => n > 0)
    .map(([code]) => code);
  const movers = [...new Set([...held, ...state.watchlist])]
    .flatMap((code) => {
      const p = watchlist.data.items[code];
      return p ? [{ code, ...p, volume: p.relativeVolume }] : [];
    })
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  const mover = movers[0];
  return (
    <section className="border-y bg-secondary px-4 py-4">
      <Button
        variant="ghost"
        className="h-auto w-full justify-between gap-3 whitespace-normal px-0 text-left hover:bg-transparent"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-3">
          <Sunrise className="size-6 shrink-0 text-gold-foreground" />
          <span>
            <span className="block font-bold">Classroom Morning Market Pulse</span>
            <span className="block text-xs font-normal text-muted-foreground">
              {pulse.data.closeDate ?? watchlist.data.closeDate} · {sourceLabel(pulse.source)} briefing
            </span>
          </span>
        </span>
        {open ? <ChevronUp /> : <ChevronDown />}
      </Button>
      {open ? (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted-foreground">
            {pulse.source === "sample" ? "Fictional classroom briefing." : "Connected end-of-day briefing; observations do not prove causes."} Personal impact uses covered tickers at {watchlist.data.closeDate} ({sourceLabel(watchlist.source)}).
          </p>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ["Market close", pulse.data.close],
              ["Sector rotation", pulse.data.rotation],
              ["Wider markets", pulse.data.wider],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="border-y py-3">
            <h3 className="text-sm font-bold">Your portfolio & watchlist impact</h3>
            <p className="mt-1 text-sm">
              {mover
                ? `${held.includes(mover.code) ? "In your portfolio" : "On your watchlist"}: ${mover.code} ${mover.change > 0 ? "+" : ""}${mover.change.toFixed(2)}% · ${quadrant(mover.change, mover.volume)} · biggest absolute daily move among your saved tickers.`
                : "No saved tickers yet. Your personal sample impact appears when you add a company or fund."}
            </p>
          </div>
          {mover ? <div className="@container"><TickerIntelligenceCards key={mover.code} code={mover.code} quote={watchlist.data.items[mover.code]} source={watchlist.source} quotes={watchlist.data.items} /></div> : <p className="text-xs text-muted-foreground">Save a ticker to see its company news here.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Button
                variant="ghost"
                className="h-auto justify-start whitespace-normal px-0 text-left"
                onClick={() => setTermOpen(!termOpen)}
                aria-expanded={termOpen}
              >
                <BookOpen className="size-4" />
                Economic term of the day · {term?.term}
                {termOpen ? <ChevronUp /> : <ChevronDown />}
              </Button>
              {termOpen ? <p className="mt-2 text-sm">{term?.meaning}</p> : null}
            </div>
            <div>
              <h3 className="text-sm font-bold">60-second class discussion</h3>
              <p className="mt-2 text-sm">{term?.question}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                ACARA v9 Economics & Business / QCAA Economics · interpreting evidence · draft
                educator mapping
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={!ready || !today || (state.pulseDays ?? []).includes(today)}
            onClick={() =>
              setState((old) => ({ ...old, pulseDays: recordPulse(old.pulseDays ?? [], today) }))
            }
          >
            <Check className="size-4" />
            {(state.pulseDays ?? []).includes(today)
              ? "Today's briefing marked as read"
              : "Mark today's briefing as read"}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
