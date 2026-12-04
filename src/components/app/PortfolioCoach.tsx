import { Eye, ShieldCheck } from "lucide-react";
import type { DemoState } from "@/lib/demo-engine";
import { diversificationBreakdown } from "@/lib/classroom-learning";
import { allocationGap, holdingRows, sourceLabel, type PortfolioFeed } from "@/lib/portfolio";

export function PortfolioCoachingNotes({ state, feed, source }: { state: DemoState; feed: PortfolioFeed; source: "live" | "cached" | "sample" }) {
  const prices = Object.fromEntries(Object.entries(feed.quotes).map(([code, item]) => [code, item.price]));
  const health = diversificationBreakdown(state, prices);
  const rows = holdingRows(state, feed);
  const core = allocationGap(state, feed);
  const overCap = rows.filter((row) => row.overCap);
  return (
    <div className="space-y-5 border-y py-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">Portfolio-linked evidence</h2>
        <span className="rounded-full border px-2 py-1 text-[10px] font-bold">{sourceLabel(source)} · {feed.closeDate}</span>
      </div>
      <section className="grid grid-cols-3 gap-2 rounded-xl bg-tone-violet-soft p-3 text-center">
        <div><p className="text-lg font-bold">{health.score}/100</p><p className="text-[10px] text-muted-foreground">Health</p></div>
        <div><p className="text-lg font-bold">{core.percent.toFixed(1)}%</p><p className="text-[10px] text-muted-foreground">ETF core</p></div>
        <div><p className="text-lg font-bold">{overCap.length}</p><p className="text-[10px] text-muted-foreground">Cap flags</p></div>
      </section>
      <section>
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="size-5 text-tone-emerald" />Data-linked coaching notes</h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed">
          <li>{overCap.length ? `${overCap.map((row) => `${row.code} is ${row.weight.toFixed(1)}%, or ${(row.weight - 20).toFixed(1)} percentage points over the cap`).join("; ")}. What would you change about your reasoning or portfolio fit?` : "No current company holding is over the 20% classroom cap. What keeps your portfolio balanced?"}</li>
          <li>{core.gap > 0 ? `The ETF core is ${core.percent.toFixed(1)}%, ${core.gap.toFixed(0)} virtual dollars below the 40% target at current values. This is a gentle reminder, not an instruction to trade.` : "The 40% ETF target is met. What fund overlap and market risks still need checking?"}</li>
          <li>{health.capBreach ? "The cap breach removes all spread-and-balance points in this learning indicator." : "Spread and balance consider the number and relative size of invested positions, not future returns."}</li>
        </ul>
      </section>
      <section className="rounded-xl border-l-4 border-tone-sky bg-tone-sky-soft p-4">
        <h3 className="flex items-center gap-2 font-bold"><Eye className="size-5" />What to watch</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed"><li>Recheck company weights at the next close; prices can change concentration.</li><li>Compare each saved thesis with new price, volume and sector evidence.</li><li>No verified earnings calendar is connected. Prepare questions without assuming future announcements.</li></ul>
      </section>
    </div>
  );
}
