import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { arrow, companyMovers, feedMoverQuotes, isIndexFeed, sampleIndex, signed } from "@/lib/market-feed";
import { isPortfolioFeed, samplePortfolioFeed, sourceLabel } from "@/lib/portfolio";
import { Button } from "@/components/ui/button";
import { useDemo } from "./DemoProvider";

const TICKER_COLOURS = [
  "text-tone-violet", "text-tone-emerald", "text-tone-sky", "text-home-coral",
  "text-tone-amber", "text-primary-deep", "text-radar-pressure", "text-gold-foreground",
  "text-radar-consolidation", "text-foreground",
];

export function MarketTicker({ className = "" }: { className?: string }) {
  const { state, ready } = useDemo();
  const index = useMarketFeed("index", sampleIndex(state.day), isIndexFeed);
  const market = useMarketFeed("portfolio", samplePortfolioFeed(state.day), isPortfolioFeed);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  const watch = [...new Set([...state.watchlist, ...Object.keys(state.holdings).filter((code) => (state.holdings[code] ?? 0) > 0)])];
  const codes = watch.length ? watch : companyMovers(state.day).slice(0, 8).map((m) => m.code);
  const items = [
    `ASX 200 ${index.data.level.toLocaleString("en-AU")} ${arrow(index.data.change)} ${signed(index.data.change, 2)}% · ${sourceLabel(index.source)}`,
    ...feedMoverQuotes(codes, state.day, market.data.quotes, market.source).map((m) => `${m.code} ${m.price.toFixed(2)} ${arrow(m.change)} ${signed(m.change, 2)}% · ${sourceLabel(m.source)}`),
    `Close ${market.data.closeDate}`,
  ];
  return (
    <section aria-label="Market ticker" className={`flex min-w-0 items-center gap-1 overflow-hidden rounded-xl bg-home-neon p-1.5 text-sm shadow-home-glow ${className}`}>
      <div className="min-w-0 flex-1 overflow-hidden rounded-lg bg-card-strong py-2.5">
        {ready ? <div className="home-ticker-track flex w-max whitespace-pre font-mono font-semibold" style={{ animationPlayState: playing ? "running" : "paused" }}>
          {[0, 1].map((copy) => <div key={copy} aria-hidden={copy === 1} className="flex shrink-0">
            {items.map((item, i) => <span key={item} className={`px-4 ${TICKER_COLOURS[i % TICKER_COLOURS.length]}`}>
              {item}<span className="pl-8 text-muted-foreground">·</span>
            </span>)}
          </div>)}
        </div> : <span className="px-4 text-xs text-muted-foreground">Loading last close…</span>}
      </div>
      <Button type="button" variant="ghost" size="icon" className="mr-1 size-8 shrink-0 text-home-neon-ink hover:bg-card-strong/70" aria-label={playing ? "Pause market ticker" : "Play market ticker"} onClick={() => setPlaying((value) => !value)}>
        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      </Button>
    </section>
  );
}