import { useState } from "react";
import { Check, Save } from "lucide-react";
import { useDemo } from "./DemoProvider";
import { captureRadar, reviewReady } from "@/lib/demo-radar";
import { money, quadrant, quote, sessionLabel } from "@/lib/demo-market";
import type { Order } from "@/lib/demo-engine";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

function ReviewItem({ order }: { order: Order }) {
  const { state, setState, ready } = useDemo();
  const [text, setText] = useState(order.review ?? "");
  const [saved, setSaved] = useState(false);
  const then = order.radar ?? captureRadar(order.code, order.placedDay);
  const now = captureRadar(order.code, state.day);
  if (!then || !now) return null;
  const due = reviewReady(order, state.day);
  return (
    <article className="rounded-lg border bg-card p-4">
      <h3 className="font-bold">
        {order.code} · {order.side === "buy" ? "Buy" : "Sell"} {order.quantity} · filled{" "}
        {money(order.fillPrice ?? 0)}
      </h3>
      <p className="mt-2 text-sm">{order.thesis}</p>
      {!order.radar ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Reconstructed sample context · this older order has no saved Radar snapshot.
        </p>
      ) : null}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[
          ["At decision", then],
          ["Now", now],
        ].map(([label, observation]) => {
          if (typeof observation === "string" || !observation) return null;
          return (
            <div key={String(label)}>
              <p className="text-xs font-semibold text-muted-foreground">
                {String(label)} · {sessionLabel(observation.day)}
              </p>
              <p className="mt-1 text-sm font-semibold">
                {quadrant(observation.change, observation.volume)}
              </p>
              <p className="mt-1 text-sm">
                {observation.change.toFixed(2)}% · {observation.volume.toFixed(2)}× volume ·{" "}
                {money(observation.price)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {quote(order.code, observation.day)?.etf
                  ? "ETF · sector not comparable"
                  : `Sector ${observation.sectorChange.toFixed(2)}%`}{" "}
                · sample basket {observation.marketChange.toFixed(2)}%
              </p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {then.evidence.length}/4 investigation checks recorded · Price since fill{" "}
        {((now.price / (order.fillPrice ?? then.price) - 1) * 100).toFixed(2)}%. A changed outcome
        does not prove or disprove the quality of your process.
      </p>
      {due ? (
        <div className="mt-4 space-y-2">
          <Label htmlFor={`review-${order.id}`}>
            Did your evidence hold up? What would you investigate differently?
          </Label>
          <Textarea
            id={`review-${order.id}`}
            maxLength={1000}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSaved(false);
            }}
          />
          <Button
            size="sm"
            variant="outline"
            disabled={!ready || !text.trim()}
            onClick={() => {
              setState((old) => ({
                ...old,
                orders: old.orders.map((o) =>
                  o.id === order.id ? { ...o, review: text.trim() } : o,
                ),
              }));
              setSaved(true);
            }}
          >
            <Save />
            Save reflection
          </Button>
          {saved ? (
            <span
              role="status"
              className="ml-3 inline-flex items-center gap-1 text-sm text-primary"
            >
              <Check className="size-4" />
              Saved on this device
            </span>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-sm text-primary">
          Reflection opens after three closes following the fill ·{" "}
          {sessionLabel(order.placedDay + 4)}
        </p>
      )}
    </article>
  );
}

export function TradeReview() {
  const { state } = useDemo();
  const orders = state.orders.filter((o) => o.status === "filled");
  return (
    <section className="border-t pt-5">
      <h2 className="text-xl font-bold">Decision review · then versus now</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Review evidence, uncertainty and portfolio fit—not just profit. This then/now replay uses
        fictional simulation prices and volumes, not the connected market close. Reflections stay on this device.
      </p>
      {orders.length ? (
        <div className="mt-4 space-y-4">
          {[...orders].reverse().map((o) => (
            <ReviewItem key={o.id} order={o} />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm">
          Your first filled order will appear here with its decision-session Radar context.
        </p>
      )}
    </section>
  );
}
