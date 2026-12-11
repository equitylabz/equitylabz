import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { WatchlistRange } from "@/lib/watchlist-data";
import type { WatchlistFeedItem } from "@/lib/watchlist-feed";

export function WatchlistChart({ code, item, compare }: { code: string; item: WatchlistFeedItem; compare?: { code: string; item: WatchlistFeedItem } | undefined }) {
  const [range, setRange] = useState<WatchlistRange>("month");
  const gradientId = `watchlist-gradient-${code}-${useId().replace(/:/g, "")}`;
  const points = item.history[range];
  const otherPoints = compare?.item.history[range] ?? [];
  const relative = otherPoints.length >= 2 && points.length >= 2;
  const pct = (series: typeof points) => series.map((point) => (point.price / (series[0]?.price || 1) - 1) * 100);
  const values = relative ? pct(points) : points.map((point) => point.price);
  const otherValues = relative ? pct(otherPoints) : [];
  const low = Math.min(...values, ...otherValues);
  const high = Math.max(...values, ...otherValues);
  const span = Math.max(0.01, high - low);
  const place = (series: number[]) => series.map((value, index) => ({
    x: (index / Math.max(series.length - 1, 1)) * 300,
    y: 82 - ((value - low) / span) * 66,
  }));
  const coordinates = place(values);
  const line = coordinates.map((point) => `${point.x},${point.y}`).join(" ");
  const otherLine = place(otherValues).map((point) => `${point.x},${point.y}`).join(" ");
  const label = (value: number) => (relative ? `${value >= 0 ? "+" : ""}${value.toFixed(1)}%` : value.toFixed(2));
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
      <svg viewBox="0 0 300 96" className="mt-2 h-28 w-full" role="img" aria-label={relative && compare ? `${code} and ${compare.code} ${range} percentage change comparison` : `${code} ${range} price chart, low ${low.toFixed(2)}, high ${high.toFixed(2)} dollars`}>
        <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" /><stop offset="100%" stopColor="var(--primary)" stopOpacity="0.03" /></linearGradient></defs>
        <line x1="0" y1="16" x2="300" y2="16" stroke="var(--border)" /><line x1="0" y1="82" x2="300" y2="82" stroke="var(--border)" />
        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline points={line} fill="none" stroke="var(--primary-deep)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {relative ? <polyline points={otherLine} fill="none" stroke="var(--radar-pressure)" strokeWidth="2.5" strokeDasharray="6 4" strokeLinejoin="round" /> : null}
      </svg>
      <div className="flex justify-between font-mono text-[11px] tabular-nums text-muted-foreground"><span>Low {label(low)}</span><span>High {label(high)}</span></div>
      {relative && compare ? (
        <p className="mt-2 flex flex-wrap gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-[3px]" style={{ borderColor: "var(--primary-deep)" }} />{code} {label(values.at(-1) ?? 0)}</span>
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: "var(--radar-pressure)" }} />{compare.code} {label(otherValues.at(-1) ?? 0)}</span>
          <span className="font-normal text-muted-foreground">% change since the first day shown</span>
        </p>
      ) : null}
    </div>
  );
}
