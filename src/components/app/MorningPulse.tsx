import { useState } from "react";
import { ChevronDown, ChevronUp, Sunrise, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./DemoProvider";
import { quadrant, quote, sessionLabel } from "@/lib/demo-market";

export function MorningPulse() {
  const { state } = useDemo();
  const [open, setOpen] = useState(true);
  const [termOpen, setTermOpen] = useState(false);
  const held = Object.entries(state.holdings)
    .filter(([, n]) => n > 0)
    .map(([code]) => code);
  const movers = [...new Set([...held, ...state.watchlist])]
    .flatMap((code) => {
      const p = quote(code, state.day);
      return p ? [p] : [];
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
              Tue 1 Dec 2026 · 7:30am AEST · Sample briefing
            </span>
          </span>
        </span>
        {open ? <ChevronUp /> : <ChevronDown />}
      </Button>
      {open ? (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted-foreground">
            Fictional briefing figures—not verified observations. Personal impact uses your selected
            portfolio session: {sessionLabel(state.day)}.
          </p>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              ["S&P/ASX 200 sample close", "8,763.8 (+0.86%)"],
              ["Leading sample sectors", "Info Tech +2.73% · Materials +1.45%"],
              ["Macro snapshot · USD", "Gold $3,593/oz · Brent $96.12 · AUD/USD $0.6637"],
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Button
                variant="ghost"
                className="h-auto justify-start whitespace-normal px-0 text-left"
                onClick={() => setTermOpen(!termOpen)}
                aria-expanded={termOpen}
              >
                <BookOpen className="size-4" />
                Relative Volume (20-Day Avg){termOpen ? <ChevronUp /> : <ChevronDown />}
              </Button>
              {termOpen ? (
                <p className="mt-2 text-sm">
                  Shares traded today divided by the average over the prior 20 trading days. If
                  usual volume is 1 million shares and today is 1.5 million, RVOL is 1.5×. It
                  measures activity, not whether a share will rise.
                </p>
              ) : null}
            </div>
            <div>
              <h3 className="text-sm font-bold">60-second class discussion</h3>
              <p className="mt-2 text-sm">
                Two companies rise 2%, but one has 0.7× volume and the other 1.6×—what extra
                evidence would you seek before explaining the difference?
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                ACARA v9 Economics & Business / QCAA Economics · interpreting evidence · draft
                educator mapping
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
