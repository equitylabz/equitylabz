import { useDemo } from "./DemoProvider";
import { TradeReview } from "./TradeReview";
import { money, quadrant, quote, sessionLabel } from "@/lib/demo-market";
import { remainingBuyLots } from "@/lib/classroom-learning";
import { Textarea } from "@/components/ui/textarea";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";
import { sourceLabel } from "@/lib/portfolio";

export function ThesisJournal() {
  const { state, setState, ready } = useDemo();
  const market = useMarketFeed("watchlist", sampleWatchlistFeed(state.day), isWatchlistFeed);
  const lots = remainingBuyLots(state);
  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-xl font-bold">Thesis Journal · 3. Reflect</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Every decision, including cancelled and rejected orders. Unrealised P&L uses remaining
          bought shares after FIFO sale matching; excludes fees and dividends.
        </p>
        {state.orders.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs text-muted-foreground">
                <tr>
                  <th className="p-2">Date / ticker</th>
                  <th className="p-2">Entry quadrant / thesis</th>
                  <th className="p-2">Current quadrant</th>
                  <th className="p-2">Unrealised P&L</th>
                </tr>
              </thead>
              <tbody>
                {[...state.orders].reverse().map((o) => {
                  const real = market.data.items[o.code];
                  const sample = quote(o.code, state.day);
                  const current = real ? { ...real, volume: real.relativeVolume } : sample;
                  const source = real ? market.source : "sample";
                  const remaining = lots[o.id] ?? 0;
                  const pnl =
                    current && o.fillPrice !== undefined && remaining > 0
                      ? (current.price - o.fillPrice) * remaining
                      : undefined;
                  return (
                    <tr key={o.id} className="border-b align-top">
                      <td className="min-w-32 p-2">
                        <p className="font-bold">
                          {o.code} · {o.side}
                        </p>
                        <p className="text-xs text-muted-foreground">{sessionLabel(o.placedDay)}</p>
                        <p className="mt-1 text-xs text-primary">{o.status}</p>
                      </td>
                      <td className="min-w-56 p-2">
                        <p className="text-xs font-semibold">{o.quadrant}</p>
                        <p className="mt-1">{o.thesis}</p>
                        {o.status === "filled" ? (
                          <div className="mt-3 space-y-1">
                            <label
                              htmlFor={`journal-note-${o.id}`}
                              className="text-xs font-semibold"
                            >
                              Post-trade reflection note
                            </label>
                            <Textarea
                              id={`journal-note-${o.id}`}
                              disabled={!ready}
                              rows={2}
                              maxLength={1000}
                              value={o.review ?? ""}
                              placeholder="What evidence held up? What remains uncertain?"
                              onChange={(e) =>
                                setState((old) => ({
                                  ...old,
                                  orders: old.orders.map((order) =>
                                    order.id === o.id
                                      ? { ...order, review: e.target.value }
                                      : order,
                                  ),
                                }))
                              }
                            />
                            <p className="text-[10px] text-muted-foreground">
                              Saved in this simulation · formal then/now review opens after three
                              closes.
                            </p>
                          </div>
                        ) : o.review ? (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Reflection: {o.review}
                          </p>
                        ) : null}
                      </td>
                      <td className="min-w-40 p-2 text-xs">
                        {current ? quadrant(current.change, current.volume) : "Unavailable"}
                        <p className="mt-1 text-[10px] text-muted-foreground">{sourceLabel(source)} · {real ? market.data.closeDate : sessionLabel(state.day)}</p>
                      </td>
                      <td className="whitespace-nowrap p-2 font-semibold">
                        {pnl === undefined ? "—" : money(pnl)}
                        <p className="text-[10px] font-normal text-muted-foreground">{sourceLabel(source)} valuation · simulated fill cost</p>
                        {remaining > 0 ? (
                          <p className="text-xs font-normal text-muted-foreground">
                            {remaining} shares still held
                          </p>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm">Your first practice order will start your journal.</p>
        )}
      </section>
      <TradeReview />
    </div>
  );
}
