import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDemo } from "./DemoProvider";
import { money, quadrant, QUADRANTS, quote as sampleQuote } from "@/lib/demo-market";
import { fillNow, orderError, type Order } from "@/lib/demo-engine";
import { watchlistAmountError, type WatchlistItem } from "@/lib/watchlist-data";
import type { WatchlistFeedItem } from "@/lib/watchlist-feed";

import { GuestLock } from "./GuestLock";

export function WatchlistOrderDialog({
  item,
  quote,
  prices,
  open,
  onOpenChange,
  initialQuadrant,
}: {
  initialQuadrant?: string | undefined;
  item: WatchlistItem | null;
  quote: WatchlistFeedItem | null;
  prices: Record<string, number>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {item && quote ? (
        <OrderForm
          key={item.code}
          item={item}
          quote={quote}
          prices={prices}
          initialQuadrant={initialQuadrant}
          close={() => onOpenChange(false)}
        />
      ) : null}
    </Dialog>
  );
}

function OrderForm({
  item,
  quote,
  prices,
  close,
  initialQuadrant,
}: {
  initialQuadrant?: string | undefined;
  item: WatchlistItem;
  quote: WatchlistFeedItem;
  prices: Record<string, number>;
  close: () => void;
}) {
  const { state, setState, ready, guest } = useDemo();
  const [amount, setAmount] = useState(String(Math.min(500, Math.floor(state.cash))));
  const [thesis, setThesis] = useState("");
  const [selectedQuadrant, setQuadrant] = useState(initialQuadrant ?? "");
  const [error, setError] = useState<string | null>(null);
  const dollars = Number(amount);
  const quantity =
    Number.isFinite(dollars) && quote.price > 0 ? Math.floor(dollars / quote.price) : 0;
  const cost = quantity * quote.price;
  const equity =
    state.cash +
    Object.entries(state.holdings).reduce(
      (sum, [code, shares]) =>
        sum + shares * (prices[code] ?? sampleQuote(code, state.day)?.price ?? 0),
      0,
    );
  const draft = {
    code: item.code,
    side: "buy" as const,
    quantity,
    thesis: thesis.trim(),
    quadrant: selectedQuadrant,
  };
  const amountError = watchlistAmountError(item, dollars, state.cash);
  const ruleError = useMemo(
    () => amountError ?? orderError(state, draft, quote.price, equity),
    [
      amountError,
      state,
      draft.code,
      draft.quantity,
      draft.thesis,
      draft.quadrant,
      quote.price,
      equity,
    ],
  );
  const observed = quadrant(quote.change, quote.relativeVolume);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (guest) return;
    if (ruleError) {
      setError(ruleError);
      return;
    }
    const order: Order = {
      ...draft,
      id: crypto.randomUUID(),
      status: "pending",
      placedDay: state.day,
    };
    setState((old) => fillNow(old, order, quote.price, equity));
    toast.success(`${item.code} added to your portfolio at ${money(quote.price)}`);
    close();
  }
  if (guest) return <DialogContent><DialogTitle>Order ticket locked</DialogTitle><DialogDescription>Practice orders require sign-in.</DialogDescription><GuestLock title="Practice orders locked" /></DialogContent>;
  return (
    <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Practise with {item.code}</DialogTitle>
        <DialogDescription>
          {item.name} · {money(quote.price)} per unit. Nothing is added until you place the order.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="watchlist-amount">Virtual amount (AUD)</Label>
          <Input
            id="watchlist-amount"
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            About {quantity} whole {item.etf ? "units" : "shares"} · estimated {money(cost)}.
            Available cash {money(state.cash)}.
          </p>
        </div>
        <div
          className={`rounded-xl border p-3 text-xs leading-relaxed ${item.etf ? "bg-tone-sky-soft" : "bg-tone-amber-soft"}`}
        >
          {item.etf
            ? "ETF: counts toward the 40% ETF target. The single-company cap does not apply, but diversification and cash still matter."
            : "Company cap: this new order cannot exceed $2,000, and total company exposure must remain within 20% of portfolio value."}
          <br />
          Gentle target: at least 40% of the $10,000 starting portfolio ($4,000+) in ETFs. This is a reminder, not an order block.
        </div>
        <div className="space-y-2">
          <Label htmlFor="watchlist-quadrant">Observed Radar quadrant</Label>
          <select
            id="watchlist-quadrant"
            required
            value={selectedQuadrant}
            onChange={(event) => setQuadrant(event.target.value)}
            className="min-h-11 w-full rounded-md border bg-card px-3 text-sm"
          >
            <option value="">Choose what you observed</option>
            {QUADRANTS.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Current price/volume description: {observed}. You choose the observation; it is not a
            prediction.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="watchlist-thesis">Your one-sentence thesis</Label>
          <Textarea
            id="watchlist-thesis"
            minLength={20}
            maxLength={500}
            required
            rows={4}
            value={thesis}
            onChange={(event) => setThesis(event.target.value)}
            placeholder="What did you observe, what evidence supports it, and what risk will you review?"
          />
          <p className="text-xs text-muted-foreground">
            Write at least 20 characters in a full sentence ending in punctuation.
          </p>
        </div>
        {error || ruleError ? (
          <p
            role="alert"
            className="rounded-lg bg-tone-amber-soft p-3 text-sm font-semibold text-destructive"
          >
            {error ?? ruleError}
          </p>
        ) : null}
        <p className="text-xs leading-relaxed text-muted-foreground">
          End-of-day simulation only. The order fills straight away at the latest closing price
          shown above. No real money is used.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={close}>
            Keep investigating
          </Button>
          <Button type="submit" disabled={!ready || Boolean(ruleError)}>
            Place practice order
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
