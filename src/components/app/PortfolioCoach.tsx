import { useState } from "react";
import { ArrowUpRight, Eye, ShieldCheck } from "lucide-react";
import type { DemoState } from "@/lib/demo-engine";
import { diversificationBreakdown } from "@/lib/classroom-learning";
import { allocationGap, holdingRows, thesisFeedback, type PortfolioFeed } from "@/lib/portfolio";
import { useDemo } from "./DemoProvider";
import { CoachAvatar, CoachPresence } from "./CoachAvatar";
import { CoachConversation } from "./CoachConversation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { DemoLink } from "./DemoLink";

export function PortfolioCoach({
  state,
  feed,
  open: controlledOpen,
  onOpenChange,
}: {
  state: DemoState;
  feed: PortfolioFeed;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { coachIdentity } = useDemo();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const prices = Object.fromEntries(
    Object.entries(feed.quotes).map(([code, item]) => [code, item.price]),
  );
  const health = diversificationBreakdown(state, prices);
  const rows = holdingRows(state, feed);
  const core = allocationGap(state, feed);
  const overCap = rows.filter((row) => row.overCap);
  const latestTheses = [...state.orders].reverse().slice(0, 8);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-primary bg-card p-2 pr-3 shadow-home-glow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        aria-label={`Open your Equity Coach, ${coachIdentity.nickname}, with this Portfolio's context`}
      >
        <span className="relative">
          <CoachAvatar identity={coachIdentity} />
          <span
            className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-primary"
            aria-hidden
          />
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-bold">{coachIdentity.nickname}</span>
          <span className="block text-[10px] text-muted-foreground">Portfolio synced</span>
        </span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex h-dvh w-full flex-col gap-4 p-4 sm:max-w-xl">
          <div className="pr-8">
            <SheetTitle>
              <CoachPresence identity={coachIdentity} />
            </SheetTitle>
            <SheetDescription className="mt-2">
              This Portfolio’s evidence is pre-loaded. Education only—no buy or sell directions.
            </SheetDescription>
          </div>
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
            <section className="grid grid-cols-3 gap-2 rounded-xl bg-tone-violet-soft p-3 text-center">
              <div>
                <p className="text-lg font-bold">{health.score}/100</p>
                <p className="text-[10px] text-muted-foreground">Health</p>
              </div>
              <div>
                <p className="text-lg font-bold">{core.percent.toFixed(1)}%</p>
                <p className="text-[10px] text-muted-foreground">ETF core</p>
              </div>
              <div>
                <p className="text-lg font-bold">{overCap.length}</p>
                <p className="text-[10px] text-muted-foreground">Cap flags</p>
              </div>
            </section>
            <section>
              <h2 className="flex items-center gap-2 font-bold">
                <ShieldCheck className="size-5 text-tone-emerald" />
                Data-linked coaching notes
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                <li>
                  {overCap.length
                    ? `${overCap.map((row) => `${row.code} is ${row.weight.toFixed(1)}%`).join("; ")}. Compare this with the 20% classroom cap and review the reasoning—not just the price.`
                    : "No current company holding is over the 20% classroom cap."}
                </li>
                <li>
                  {core.gap > 0
                    ? `The ETF core is ${core.percent.toFixed(1)}%. The 40% target is a gentle reminder, not an instruction to trade.`
                    : "The 40% ETF target is met. Fund overlap and market risk still need checking."}
                </li>
                <li>
                  {health.capBreach
                    ? "The cap breach removes all spread-and-balance points. Investigate concentration first."
                    : "Spread and balance consider the number and relative size of invested positions."}
                </li>
              </ul>
            </section>
            <section>
              <h2 className="font-bold">Saved thesis feedback</h2>
              {latestTheses.length ? (
                <div className="mt-3 space-y-3">
                  {latestTheses.map((order) => {
                    const feedback = thesisFeedback(order.thesis);
                    return (
                      <article key={order.id} className="rounded-lg border p-3">
                        <p className="text-sm font-bold">
                          {order.code} · {feedback.score}/3 evidence elements
                        </p>
                        <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">
                          {order.thesis}
                        </p>
                        <p className="mt-2 text-sm text-tone-violet">{feedback.question}</p>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          A transparent keyword coverage check—not a grade of accuracy or argument
                          quality.
                        </p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No saved thesis yet. Waiting and recording why is also a sound learning decision.
                </p>
              )}
            </section>
            <section className="rounded-xl border-l-4 border-tone-sky bg-tone-sky-soft p-4">
              <h2 className="flex items-center gap-2 font-bold">
                <Eye className="size-5" />
                What to watch
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                <li>Recheck company weights at the next close; prices can change concentration.</li>
                <li>Compare each saved thesis with new price, volume and sector evidence.</li>
                <li>
                  Record what would disconfirm your explanation. No future return is predicted.
                </li>
              </ul>
            </section>
            <Button asChild variant="outline" size="sm">
              <DemoLink to="/coach" onClick={() => setOpen(false)}>
                Coach setup & full workshop
                <ArrowUpRight />
              </DemoLink>
            </Button>
            <div className="border-t pt-4">
              <CoachConversation stateOverride={state} priceOverrides={prices} compact />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
