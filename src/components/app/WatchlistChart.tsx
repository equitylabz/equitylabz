import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { WatchlistRange } from "@/lib/watchlist-data";
import type { WatchlistFeedItem } from "@/lib/watchlist-feed";

export function WatchlistChart({ code, item }: { code: string; item: WatchlistFeedItem }) {
  const [range, setRange] = useState<WatchlistRange>("month");
  const gradientId = `watchlist-gradient-${code}-${useId().replace(/:/g, "")}`;
  const points = item.history[range];
  const values = points.map((point) => point.price);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(0.01, high - low);
  const coordinates = points.map((point, index) => ({
    x: (index / (points.length - 1)) * 300,
    y: 82 - ((point.price - low) / span) * 66,
  }));
  const line = coordinates.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `0,92 ${line} 300,92`;
  return (
    <div className="rounded-xl bg-tone-emerald-soft p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold">Price path · {range === "week" ? "Week" : range === "month" ? "Month" : "Year"}</p>
        <div className="flex gap-1" role="group" aria-label={`${code} chart period`}>
          {(["week", "month", "year"] as const).map((value) => (
            <Button key={value} type="button" size="sm" variant={range === value ? "default" : "ghost"} aria-pressed={range === value} onClick={() => setRange(value)} className="min-h-11 px-2 text-xs">
              {value === "week" ? "Week" : value === "month" ? "Month" : "Year"}
            </Button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 300 96" className="mt-2 h-28 w-full" role="img" aria-label={`${code} ${range} price chart, low ${low.toFixed(2)}, high ${high.toFixed(2)} dollars`}>
        <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" /><stop offset="100%" stopColor="var(--primary)" stopOpacity="0.03" /></linearGradient></defs>
        <line x1="0" y1="16" x2="300" y2="16" stroke="var(--border)" /><line x1="0" y1="82" x2="300" y2="82" stroke="var(--border)" />
        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline points={line} fill="none" stroke="var(--primary-deep)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="flex justify-between font-mono text-[11px] tabular-nums text-muted-foreground"><span>Low {low.toFixed(2)}</span><span>High {high.toFixed(2)}</span></div>
    </div>
  );
}
