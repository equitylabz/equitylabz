import { useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { momentumGroups } from "@/lib/radar-view-data";
import { money } from "@/lib/demo-market";
import type { RadarPoint } from "@/lib/demo-radar";

type Props = { points: RadarPoint[]; selected: string; onSelect: (code: string) => void };
export function MomentumDistribution({ points, selected, onSelect }: Props) {
  const groups = momentumGroups(points);
  const [active, setActive] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const group = active === null ? undefined : groups[active];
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
          <Button
            key={g.key}
            variant="outline"
            className={`momentum-card radar-${g.key} block h-auto min-w-0 whitespace-normal rounded-lg p-3 text-left sm:p-4`}
            data-active={active === index}
            aria-expanded={active === index}
            aria-controls="momentum-stocks"
            aria-label={`${g.name} stocks`}
            onClick={() => {
              setActive(active === index ? null : index);
              setShowAll(false);
            }}
          >
            <span className="quadrant-ink flex min-h-12 items-start gap-2 font-bold">
              <span className="text-xs opacity-70">{String(index + 1).padStart(2, "0")}</span>
              <span>{g.name}</span>
            </span>
            <span className="mt-2 flex items-baseline gap-2">
              <strong className="text-3xl font-bold">{g.count}</strong>
              <span className="text-sm text-muted-foreground">{Math.round(g.percentage)}%</span>
            </span>
            <svg
              viewBox="0 0 100 4"
              aria-label={`${g.percentage.toFixed(1)}% of selected stocks`}
              className="my-3 h-1.5 w-full rounded-full bg-background"
            >
              <rect width={g.percentage} height="4" className="quadrant-fill" />
            </svg>
            <span className="block text-xs text-muted-foreground">
              Average RVOL <strong className="quadrant-ink">{g.averageVolume.toFixed(2)}×</strong>
            </span>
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
            <span className="block min-h-8 break-words text-xs text-muted-foreground">
              {g.sectors[0] ? `Mostly ${g.sectors[0][0]}` : "No stocks at this close"}
            </span>
            <span className="quadrant-ink mt-2 flex items-center justify-between text-xs">
              {active === index ? "Close stock list" : "View stocks"}
              {active === index ? (
                <ChevronUp className="size-4" />
              ) : (
                <ChevronDown className="size-4" />
              )}
            </span>
          </Button>
        ))}
      </div>
      <div id="momentum-stocks">
        {group ? (
          <div className={`radar-${group.key} border-l-2 pl-3 sm:pl-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="quadrant-ink text-lg font-bold">
                {group.name} <span className="text-sm font-normal">· {group.count} stocks</span>
              </h3>
              {group.count > 5 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                >
                  {showAll ? "Show fewer" : "Show all"}
                  {showAll ? <ChevronUp /> : <ChevronDown />}
                </Button>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {group.description} · strongest relative volume first
            </p>
            <p className="my-3 text-sm">{group.question}</p>
            {group.stocks.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <caption className="sr-only">
                    {group.name} sample stocks, price and volume
                  </caption>
                  <thead className="border-b text-xs text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">Stock</th>
                      <th className="px-2 text-right">Price</th>
                      <th className="px-2 text-right">Change</th>
                      <th className="px-2 text-right">RVOL</th>
                      <th className="px-2 text-right">Shares traded</th>
                      <th>
                        <span className="sr-only">Inspect</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(showAll ? group.stocks : group.stocks.slice(0, 5)).map((p) => (
                      <tr
                        key={p.code}
                        className={`border-b ${selected === p.code ? "bg-secondary" : ""}`}
                      >
                        <td className="py-2 pr-3">
                          <Button
                            variant="link"
                            className="h-auto px-0 py-0 font-bold"
                            onClick={() => onSelect(p.code)}
                            aria-label={`Momentum inspect ${p.code}`}
                          >
                            {p.code}
                          </Button>
                          <span className="block max-w-40 truncate text-xs text-muted-foreground">
                            {p.name}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 text-right tabular-nums">
                          {p.price > 0 ? money(p.price) : "—"}
                        </td>
                        <td className="quadrant-ink whitespace-nowrap px-2 text-right tabular-nums">
                          {p.change > 0 ? "+" : ""}
                          {p.change.toFixed(2)}%
                        </td>
                        <td className="whitespace-nowrap px-2 text-right tabular-nums">
                          {p.volume.toFixed(2)}×
                        </td>
                        <td className="whitespace-nowrap px-2 text-right tabular-nums">
                          {p.shares.toLocaleString("en-AU")}
                        </td>
                        <td>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Open ${p.code} information`}
                            title={`Open ${p.code} information`}
                            onClick={() => onSelect(p.code)}
                          >
                            <ArrowUpRight className="size-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-4 text-sm text-muted-foreground">
                No stocks in this quadrant at this sample close.
              </p>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
