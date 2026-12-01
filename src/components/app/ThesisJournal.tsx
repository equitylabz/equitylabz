import { useDemo } from "./DemoProvider";
import { TradeReview } from "./TradeReview";
import { money, quadrant, quote, sessionLabel } from "@/lib/demo-market";
import { remainingBuyLots } from "@/lib/classroom-learning";

export function ThesisJournal() {
  const { state } = useDemo();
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
                  const current = quote(o.code, state.day);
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
                        {o.review ? (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Reflection: {o.review}
                          </p>
                        ) : null}
                      </td>
                      <td className="min-w-40 p-2 text-xs">
                        {current ? quadrant(current.change, current.volume) : "Unavailable"}
                      </td>
                      <td className="whitespace-nowrap p-2 font-semibold">
                        {pnl === undefined ? "—" : money(pnl)}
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
          <p className="mt-4 text-sm">Your first queued order will start your journal.</p>
        )}
      </section>
      <TradeReview />
    </div>
  );
}
