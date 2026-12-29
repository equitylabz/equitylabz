import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, FastForward, Plus } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  INSTRUMENTS,
  money,
  quadrant as detectQuadrant,
  QUADRANTS,
  quote,
} from "@/lib/demo-market";
import { advanceClose, fillNow, orderError, type Order } from "@/lib/demo-engine";
import { captureRadar, EVIDENCE } from "@/lib/demo-radar";
import { THESIS_STARTERS, appendThesis, thesisPhrase } from "@/lib/foundation";
import {
  portfolioCloseLabel,
  portfolioMetrics,
  readinessMessage,
  sourceLabel,
  portfolioQuoteSource,
  type FeedSource,
  type PortfolioFeed,
} from "@/lib/portfolio";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";
import { PortfolioSectionHeader } from "./PortfolioSectionHeader";

import { GuestLock } from "./GuestLock";

export function PortfolioOrderTicket({
  feed,
  source,
  onQueued,
  requestedSide,
}: {
  feed: PortfolioFeed;
  source: FeedSource;
  onQueued: () => void;
  /** Buy or sell chosen on a holding's ticker card; applied when that ticker arrives. */
  requestedSide?: "buy" | "sell" | undefined;
}) {
  const { state, setState, ready, tradeCode, setTradeCode, guest } =
    useDemo();
  const [code, setCode] = useState(tradeCode ?? "VAS");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("1");
  const [thesis, setThesis] = useState("");
  const [selectedQuadrant, setQuadrant] = useState("");
  const [evidence, setEvidence] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  useEffect(() => {
    if (!tradeCode) return;
    setCode(tradeCode);
    if (requestedSide) setSide(requestedSide);
    setQuantity("1");
    setQuadrant("");
    setTradeCode(null);
    document.getElementById("order-ticket")?.scrollIntoView({ block: "start" });
  }, [tradeCode, setTradeCode, requestedSide]);
  const instrument = INSTRUMENTS.find((item) => item.code === code);
  const sampleQuote = quote(code, state.day);
  const currentPrice = feed.quotes[code]?.price ?? sampleQuote?.price ?? 0;
  const currentSource = portfolioQuoteSource(feed, code, source);
  const marketEvidence = useMarketFeed("watchlist", sampleWatchlistFeed(state.day), isWatchlistFeed);
  const realObservation = marketEvidence.source !== "sample" ? marketEvidence.data.items[code] : undefined;
  const quantityNumber = Number(quantity);
  const estimated = quantityNumber * currentPrice;
  const metrics = portfolioMetrics(state, feed);
  const draft = {
    code,
    side,
    quantity: quantityNumber,
    thesis: thesis.trim(),
    quadrant: selectedQuadrant,
  };
  const readiness = readinessMessage(state, draft, currentPrice, metrics.value);
  const canQueue = ready && readiness.startsWith("Ready");
  const projectedShares = Math.max(
    0,
    (state.holdings[code] ?? 0) + (side === "buy" ? quantityNumber : -quantityNumber),
  );
  const projectedWeight =
    metrics.value > 0 ? ((projectedShares * currentPrice) / metrics.value) * 100 : 0;
  const capBreach = !instrument?.etf && side === "buy" && projectedWeight > 20 + 0.000001;
  const cashAfter = side === "buy" ? state.cash - estimated : state.cash + estimated;
  const observation = currentSource === "sample" ? captureRadar(code, state.day, evidence) : undefined;
  function submit(event: FormEvent) {
    event.preventDefault();
    if (guest) return;
    const error = orderError(state, draft, currentPrice, metrics.value);
    if (error) {
      setFormError(error);
      return;
    }
    const order: Order = {
      ...draft,
      id: crypto.randomUUID(),
      status: "pending",
      placedDay: state.day,
      ...(observation ? { radar: observation } : {}),
    };
    setState((old) => fillNow(old, order, currentPrice, metrics.value));
    setFormError(null);
    setThesis("");
    setQuadrant("");
    setEvidence([]);
    onQueued();
    toast.success(
      `${side === "buy" ? "Bought" : "Sold"} ${quantityNumber} ${code} at ${money(currentPrice)}`,
    );
  }
  if (guest) return <section id="order-ticket" className="rounded-2xl border bg-card p-5"><h2 className="text-xl font-bold">Order ticket</h2><GuestLock title="Practice orders locked" /></section>;
  return (
    <section
      id="order-ticket"
      className="surface-data scroll-mt-4 rounded-2xl border p-4 shadow-card sm:p-6"
      aria-labelledby="order-ticket-title"
    >
      <PortfolioSectionHeader
        icon="order"
        id="order-ticket-title"
        eyebrow="Practice · no real money"
        title="Order ticket"
        description="Practise the decision process with virtual money and a clear thesis."
        aside={<Button
          variant="outline"
          size="sm"
          disabled={!ready}
          onClick={() => {
            setState(advanceClose);
            toast.success("Advanced to the next simulated close");
          }}
        >
          <FastForward />
          Advance to next close
        </Button>}
      />
      <p className="mt-3 rounded-lg bg-tone-sky-soft p-3 text-xs leading-relaxed text-tone-sky">
        Orders fill straight away at the latest closing price shown below, so your portfolio updates
        at once. Advance to next close only moves the sample market forward one session.
      </p>
      <form onSubmit={submit} className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="instrument">Company / ETF</Label>
            <select
              id="instrument"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setQuadrant("");
                setEvidence([]);
              }}
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
            >
              {INSTRUMENTS.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.code} · {item.etf ? "ETF" : "Company"}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>Order side</Label>
            <div className="flex gap-1" role="group" aria-label="Order side">
              {(["buy", "sell"] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant={side === value ? "default" : "outline"}
                  aria-pressed={side === value}
                  onClick={() => setSide(value)}
                >
                  {value === "buy" ? "Buy" : "Sell"}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Whole shares</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              step="1"
              required
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-3 rounded-xl bg-tone-emerald-soft p-4 text-sm sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              Price <Badge variant="outline">{sourceLabel(currentSource)}</Badge>
            </div>
            <p className="mt-1 font-bold">{money(currentPrice)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">
              Estimated {side === "buy" ? "cost" : "proceeds"}
            </p>
            <p className="mt-1 font-bold">{money(Number.isFinite(estimated) ? estimated : 0)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Estimated cash after</p>
            <p className={`mt-1 font-bold ${cashAfter < 0 ? "text-destructive" : ""}`}>
              {money(Number.isFinite(cashAfter) ? cashAfter : state.cash)}
            </p>
          </div>
        </div>
        <div
          className={`rounded-xl border p-4 ${capBreach ? "border-destructive bg-tone-amber-soft" : "bg-tone-teal-soft"}`}
          role="status"
        >
          <p className="flex items-center gap-2 text-sm font-bold">
            {capBreach ? (
              <AlertTriangle className="size-5 text-destructive" />
            ) : (
              <CheckCircle2 className="size-5 text-tone-teal" />
            )}
            Guardrail check
          </p>
          <ul className="mt-2 space-y-1 text-xs leading-relaxed">
            <li>
              {instrument?.etf
                ? `${code} is an ETF: it counts toward the 40% ETF target. The single-company cap does not apply.`
                : `Projected ${code} weight: ${Number.isFinite(projectedWeight) ? projectedWeight.toFixed(1) : "0.0"}% · cap 20%.`}
            </li>
            <li>
              {side === "buy"
                ? `Available virtual cash: ${money(state.cash)}.`
                : `Available to sell: ${state.holdings[code] ?? 0} shares.`}
            </li>
            <li>
              {capBreach
                ? `This buy is blocked. Reduce shares so ${code} stays at or below 20% of portfolio value (about $2,000 at the $10,000 starting value).`
                : "Price, cash, quantity and concentration are checked when you place the order."}
            </li>
          </ul>
        </div>
        {realObservation ? <div className="border-y py-3 text-sm"><p className="font-semibold">Connected Radar observation · {marketEvidence.data.closeDate}</p><p className="mt-1">{realObservation.change.toFixed(2)}% · {realObservation.relativeVolume.toFixed(2)}× prior 20-close average · {realObservation.volumeShares.toLocaleString("en-AU")} shares traded.</p></div> : null}
        {observation ? (
          <div className="border-y py-4">
            <h3 className="font-semibold">
              Radar decision context · {portfolioCloseLabel(state.day)}
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Price change", `${observation.change.toFixed(2)}%`],
                ["Relative volume", `${observation.volume.toFixed(2)}×`],
                ["Sector", `${observation.sectorChange.toFixed(2)}%`],
                ["Sample basket", `${observation.marketChange.toFixed(2)}%`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-sm font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            <fieldset className="mt-4 space-y-2">
              <legend className="mb-2 text-sm font-semibold">Investigation checklist</legend>
              {EVIDENCE.map((item, index) => (
                <Label
                  key={item}
                  htmlFor={`evidence-${index}`}
                  className="flex items-start gap-2 text-sm font-normal leading-5"
                >
                  <Input
                    id={`evidence-${index}`}
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                    checked={evidence.includes(item)}
                    onChange={(event) =>
                      setEvidence((old) =>
                        event.target.checked
                          ? [...old, item]
                          : old.filter((value) => value !== item),
                      )
                    }
                  />
                  {item}
                </Label>
              ))}
            </fieldset>
            <Button asChild variant="outline" size="sm" className="mt-3">
              <DemoLink to="/radar">
                Revisit ASX Radar
                <ArrowRight />
              </DemoLink>
            </Button>
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="order-quadrant">
            Observed Radar quadrant <span className="text-destructive">*</span>
          </Label>
          <select
            id="order-quadrant"
            required
            value={selectedQuadrant}
            onChange={(event) => setQuadrant(event.target.value)}
            className="min-h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
          >
            <option value="">Choose a quadrant</option>
            {QUADRANTS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Current {code} {realObservation ? "connected" : "sample"} observation:{" "}
            {detectQuadrant(realObservation?.change ?? sampleQuote?.change ?? 0, realObservation?.relativeVolume ?? sampleQuote?.volume ?? 1)}. Choose it
            yourself; this is a description, not a recommendation.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="thesis">
            Your one-sentence thesis <span className="text-destructive">*</span>
          </Label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Thesis evidence starters">
            {THESIS_STARTERS.map((item) => (
              <Button
                key={item.key}
                type="button"
                variant="outline"
                size="sm"
                className="h-auto min-h-9 whitespace-normal"
                onClick={() =>
                  setThesis((old) => appendThesis(old, realObservation ? `${code} moved ${realObservation.change.toFixed(2)}% on ${realObservation.relativeVolume.toFixed(2)}× usual volume; I will investigate company evidence and concentration risk.` : thesisPhrase(code, state.day, item.key)))
                }
              >
                <Plus className="size-3" />
                {item.label}
              </Button>
            ))}
          </div>
          <Textarea
            id="thesis"
            required
            minLength={20}
            maxLength={500}
            value={thesis}
            onChange={(event) => setThesis(event.target.value)}
            placeholder="One full sentence: observation, evidence, uncertainty and what you will review."
          />
          <p className="text-xs text-muted-foreground">
            A full sentence needs at least 20 characters and ending punctuation. Starters help you
            gather evidence; edit them into your own reasoning.
          </p>
        </div>
        {formError ? (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {formError}
          </p>
        ) : null}
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          <Button type="submit" disabled={!canQueue}>
            <Plus />
            Place order
          </Button>
          <p
            role="status"
            className={`text-xs leading-relaxed ${canQueue ? "text-primary" : "text-muted-foreground"}`}
          >
            {readiness}
          </p>
        </div>
      </form>
    </section>
  );
}
