import { useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { momentumGroups } from "@/lib/radar-view-data";
import type { RadarPoint } from "@/lib/demo-radar";

type Props = { points: RadarPoint[]; selected: string; onSelect: (code: string) => void };
export function MomentumDistribution({ points, selected, onSelect }: Props) {
  const groups = momentumGroups(points);
  const [active, setActive] = useState(0);
  const [explain, setExplain] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const group = groups[active];
  if (!group) return null;
  return (
    <section aria-labelledby="momentum-title" className="space-y-4 border-b pb-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Price × participation
          </p>
          <h2 id="momentum-title" className="mt-1 text-2xl font-bold">
            Momentum distribution
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">{points.length} stocks · selected universe</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {groups.map((g, index) => (
          <article
            key={g.key}
            className={`momentum-card radar-${g.key} min-w-0 rounded-lg border p-3 sm:p-4`}
            data-active={active === index}
          >
            <Button
              variant="ghost"
              onClick={() => {
                setActive(index);
                setShowAll(false);
                setExplain(false);
              }}
              aria-pressed={active === index}
              className="quadrant-ink h-auto w-full justify-start whitespace-normal px-0 py-0 text-left hover:bg-transparent"
            >
              <span className="flex min-h-12 items-start gap-2">
                <span className="text-xs opacity-70">{String(index + 1).padStart(2, "0")}</span>
                <span>{g.name}</span>
              </span>
            </Button>
            <div className="mt-2 flex items-baseline gap-2">
              <strong className="text-3xl font-bold">{g.count}</strong>
              <span className="text-sm text-muted-foreground">{Math.round(g.percentage)}%</span>
            </div>
            <svg
              viewBox="0 0 100 4"
              aria-label={`${g.percentage.toFixed(1)}% of selected stocks`}
              className="my-3 h-1.5 w-full rounded-full bg-background"
            >
              <rect width={g.percentage} height="4" className="quadrant-fill" />
            </svg>
            <p className="text-xs text-muted-foreground">
              Average RVOL <strong className="quadrant-ink">{g.averageVolume.toFixed(2)}×</strong>
            </p>
            <svg
              viewBox="0 0 100 5"
              className="my-2 h-2 w-full rounded-full bg-background"
              aria-label="Sector composition"
            >
              {g.sectors.map(([sector, count], i) => (
                <rect
                  key={sector}
                  x={
                    (g.sectors.slice(0, i).reduce((n, s) => n + s[1], 0) / Math.max(g.count, 1)) *
                    100
                  }
                  width={(count / Math.max(g.count, 1)) * 100}
                  height="5"
                  opacity={1 - i * 0.1}
                  className="quadrant-fill"
                  stroke="var(--card)"
                  strokeWidth="0.5"
                >
                  <title>
                    {sector}: {count} stocks
                  </title>
                </rect>
              ))}
            </svg>
            <p className="min-h-8 break-words text-xs text-muted-foreground">
              {g.sectors[0] ? `Mostly ${g.sectors[0][0]}` : "No stocks at this close"}
            </p>
            <Button
              variant="link"
              size="sm"
              className="quadrant-ink mt-2 h-auto whitespace-normal px-0 text-xs"
              onClick={() => {
                setActive(index);
                setExplain(true);
              }}
            >
              <Info className="size-3" />
              What does this mean?
            </Button>
          </article>
        ))}
      </div>
      <div className={`radar-${group.key} border-l-2 pl-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="quadrant-ink text-lg font-bold">
            {group.name} <span className="text-sm font-normal">· {group.count} stocks</span>
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll((v) => !v)}
            aria-expanded={showAll}
          >
            {showAll ? "Show fewer" : "Show all"}
            {showAll ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {group.description} · strongest relative volume first
        </p>
        {explain ? <p className="my-3 border-y py-3 text-sm">{group.question}</p> : null}
        {group.stocks.length ? (
          <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
            {(showAll ? group.stocks : group.stocks.slice(0, 4)).map((p) => (
              <Button
                key={p.code}
                variant="ghost"
                aria-label={`Momentum inspect ${p.code}`}
                onClick={() => onSelect(p.code)}
                className={`h-12 justify-between gap-2 border-b px-0 text-left ${selected === p.code ? "bg-secondary" : ""}`}
              >
                <span className="min-w-0">
                  <span className="font-bold">{p.code}</span>
                  <span className="block max-w-40 truncate text-xs font-normal text-muted-foreground">
                    {p.name}
                  </span>
                </span>
                <span className="quadrant-ink whitespace-nowrap text-xs">
                  {p.change > 0 ? "+" : ""}
                  {p.change.toFixed(2)}%
                </span>
                <span className="whitespace-nowrap text-xs text-muted-foreground">
                  {p.volume.toFixed(2)}×
                </span>
                <ArrowUpRight className="size-3 shrink-0" />
              </Button>
            ))}
          </div>
        ) : (
          <p className="py-4 text-sm text-muted-foreground">
            No stocks in this quadrant at this sample close.
          </p>
        )}
      </div>
    </section>
  );
}
