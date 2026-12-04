import { useEffect, useState, type FormEvent } from "react";
import { DemoLink as Link } from "./DemoLink";
import { Plus, Minus, ArrowRight, FastForward, X, Search } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { INSTRUMENTS, money, quadrant, quote, QUADRANTS, sessionLabel } from "@/lib/demo-market";
import { advanceClose, coreValue, orderError, totalValue, type Order } from "@/lib/demo-engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { captureRadar, EVIDENCE, radarQuote } from "@/lib/demo-radar";
import { ThesisJournal } from "./ThesisJournal";
import { MorningPulse } from "./MorningPulse";
import { diversificationHealth } from "@/lib/classroom-learning";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PortfolioInsights } from "./PortfolioInsights";
import { THESIS_STARTERS, thesisPhrase, appendThesis, capStatus } from "@/lib/foundation";

export function WatchlistDemo() {
  const { state, setState, ready } = useDemo();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const visible = INSTRUMENTS.filter(
    (i) =>
      `${i.code} ${i.name} ${i.sector}`.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" || (filter === "saved" ? state.watchlist.includes(i.code) : i.etf)),
  );
  const stocks = state.watchlist.filter((c) =>
    INSTRUMENTS.some((i) => i.code === c && !i.etf),
  ).length;
  return (
    <div className="space-y-5">
      <PageHeader
        title="Watchlist"
        intro="Curated ASX 100 company examples and seven eligible ETFs · Illustrative closing prices"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-y py-3">
        <p className="text-sm">
          <span className="font-semibold text-primary">
            Module 1 mission · {Math.min(3, stocks)}/3 companies
          </span>
          <br />
          {stocks >= 3
            ? "Complete · three ASX company examples added"
            : "Add three companies—not ETFs—to complete the mission."}
        </p>
        <Button asChild variant="outline">
          <Link to="/equityed">
            Return to lesson
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            aria-label="Search companies and ETFs"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search code, company or sector"
          />
        </div>
        <div className="flex gap-1" role="group" aria-label="Watchlist filter">
          {[
            ["all", "All"],
            ["saved", "Saved"],
            ["etf", "ETFs"],
          ].map(([value, label]) => (
            <Button
              key={value}
              variant={filter === value ? "secondary" : "ghost"}
              aria-pressed={filter === value}
              onClick={() => setFilter(value ?? "all")}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3">Company / fund</th>
              <th className="p-3">Close</th>
              <th className="p-3">Change</th>
              <th className="p-3">Watchlist</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((base) => {
              const i = quote(base.code, state.day) ?? base;
              const saved = state.watchlist.includes(i.code);
              return (
                <tr key={i.code} className="border-b">
                  <td className="p-3">
                    <p className="font-semibold">
                      {i.code}{" "}
                      <span className="text-xs font-normal text-primary">
                        {i.etf ? "ETF" : "ASX company"}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">{i.name}</p>
                  </td>
                  <td className="whitespace-nowrap p-3">{money(i.price)}</td>
                  <td className={`p-3 ${i.change >= 0 ? "text-primary" : "text-destructive"}`}>
                    {i.change > 0 ? "+" : ""}
                    {i.change.toFixed(2)}%
                  </td>
                  <td className="p-3">
                    <Button
                      variant={saved ? "secondary" : "outline"}
                      size="icon"
                      disabled={!ready}
                      aria-label={`${saved ? "Remove" : "Add"} ${i.code} ${saved ? "from" : "to"} watchlist`}
                      title={`${saved ? "Remove" : "Add"} ${i.code}`}
                      onClick={() =>
                        setState((old) => ({
                          ...old,
                          watchlist: saved
                            ? old.watchlist.filter((c) => c !== i.code)
                            : [...new Set([...old.watchlist, i.code])],
                        }))
                      }
                    >
                      {saved ? <Minus /> : <Plus />}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">
            {filter === "saved"
              ? "No matching saved instruments. Choose All to add a company or fund."
              : "No matching instrument in this curated demo."}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/radar">
            Explore on ASX Radar
            <ArrowRight />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/portfolio">
            Practice portfolio
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
export function PortfolioDemo() {
  const { state, setState, ready, tradeCode, setTradeCode, coachTradeThesis, setCoachTradeThesis, requestCoach } = useDemo();
  const [code, setCode] = useState(tradeCode ?? "VAS");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("39");
  const [thesis, setThesis] = useState("");
  const [selectedQuadrant, setQuadrant] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [evidence, setEvidence] = useState<string[]>([]);
  useEffect(() => {
    if (!tradeCode) return;
    setCode(tradeCode);
    setQuantity("1");
    setTradeCode(null);
    document.getElementById("order-ticket")?.scrollIntoView({ block: "start" });
  }, [tradeCode, setTradeCode]);
  useEffect(() => {
    if (!coachTradeThesis) return;
    setThesis(coachTradeThesis);
    setCoachTradeThesis("");
  }, [coachTradeThesis, setCoachTradeThesis]);
  useEffect(() => {
    const current = quote(code, state.day);
    setQuadrant(current ? quadrant(current.change, current.volume) : "");
    setEvidence([]);
  }, [code, state.day]);
  const instrument = quote(code, state.day);
  const observation = captureRadar(code, state.day, evidence);
  const volumeObservation = radarQuote(code, state.day);
  const value = totalValue(state);
  const core = coreValue(state);
  const draft = {
    code,
    side,
    quantity: Number(quantity),
    thesis: thesis.trim(),
    quadrant: selectedQuadrant,
  };
  const cap = capStatus(state, code, Number(quantity), side);
  function submit(e: FormEvent) {
    e.preventDefault();
    const error = orderError(state, draft);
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
    setState((old) => ({ ...old, orders: [...old.orders, order] }));
    setFormError(null);
    setThesis("");
    toast.success("Demo order queued for the next closing session");
  }
  const holdings = Object.entries(state.holdings).filter(([, qty]) => qty > 0);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Practice portfolio"
        intro="Virtual money only · Orders queue now and fill at the next simulated close"
      />
      <MorningPulse />
      <PortfolioInsights />
      <section className="border-b pb-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold">Diversification Health</h2>
          <span className="font-bold text-primary">{diversificationHealth(state)}/100</span>
        </div>
        <Progress
          value={diversificationHealth(state)}
          className="mt-3"
          aria-label="Diversification health"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Classroom indicator: up to 60 points for the 40% ETF core target and 40 for invested
          share. All-cash portfolios score zero; a company above 20% scores zero. ETF overlap and
          market risk remain.
        </p>
      </section>
      <Tabs defaultValue="practice">
        <TabsList className="grid h-auto w-full grid-cols-2">
          <TabsTrigger value="practice" className="whitespace-normal">
            2. Practise
          </TabsTrigger>
          <TabsTrigger value="journal" className="whitespace-normal">
            Thesis Journal · 3. Reflect
          </TabsTrigger>
        </TabsList>
        <TabsContent value="practice" className="mt-5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <span className="font-semibold text-primary">
                Core mission · {money(core)} / $4,000
              </span>
              <br />
              40%+ ETF target · 20% maximum per company
            </p>
            <Button
              variant="outline"
              disabled={!ready}
              onClick={() => {
                setState(advanceClose);
                toast.success("Advanced to the next illustrative closing session");
              }}
            >
              <FastForward />
              Advance demo to next close
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Next sample session: {sessionLabel(state.day + 1)}. Queued orders are checked again at
            the new price; insufficient cash or a cap breach rejects the order. No real market
            connection.
          </p>
          <section className="border-y py-5">
            <h2 className="text-xl font-bold">Holdings</h2>
            {holdings.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b text-muted-foreground">
                    <tr>
                      <th className="p-2">Code</th>
                      <th className="p-2">Shares</th>
                      <th className="p-2">Value</th>
                      <th className="p-2">Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map(([c, qty]) => (
                      <tr key={c} className="border-b">
                        <td className="p-2 font-semibold">{c}</td>
                        <td className="p-2">{qty}</td>
                        <td className="p-2">{money(qty * (quote(c, state.day)?.price ?? 0))}</td>
                        <td className="p-2">
                          {(((qty * (quote(c, state.day)?.price ?? 0)) / value) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Your $10,000 is currently in virtual cash. Queue an order below, then advance to the
                next close.
              </p>
            )}
          </section>
          <section id="order-ticket" className="scroll-mt-4">
            <h2 className="mb-4 text-xl font-bold">Order ticket</h2>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="instrument">Company / ETF</Label>
                  <select
                    id="instrument"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setQuadrant("");
                    }}
                    className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm"
                  >
                    {INSTRUMENTS.map((i) => (
                      <option key={i.code} value={i.code}>
                        {i.code} · {i.etf ? "ETF" : "Company"}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Order side</Label>
                  <div className="flex gap-1" role="group" aria-label="Order side">
                    {(["buy", "sell"] as const).map((s) => (
                      <Button
                        key={s}
                        type="button"
                        variant={s === side ? "default" : "outline"}
                        aria-pressed={s === side}
                        onClick={() => setSide(s)}
                      >
                        {s === "buy" ? "Buy" : "Sell"}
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
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Latest sample close {money(instrument?.price ?? 0)} · Estimated order{" "}
                {money(Number(quantity) * (instrument?.price ?? 0))} · Excludes brokerage. Actual
                demo fill uses the next closing price.
              </p>
              <p
                className={`inline-flex rounded-md border px-3 py-2 text-xs font-bold ${cap.warning ? "border-destructive text-destructive" : "border-tone-teal/30 bg-tone-teal-soft text-tone-teal"}`}
                role="status"
              >
                {!cap.valid
                  ? "Enter whole shares to check cap"
                  : cap.exempt
                    ? "ETF · company cap not applicable"
                    : cap.warning
                      ? `CAP WARNING >20% · ${cap.weight.toFixed(1)}% projected`
                      : `20% CAP OK · ${cap.weight.toFixed(1)}% projected`}
              </p>
              {observation ? (
                <div className="border-y py-4 space-y-3">
                  <h3 className="font-semibold">
                    Radar decision context · {sessionLabel(state.day)}
                  </h3>
                  <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      ["Company / ETF", `${observation.change.toFixed(2)}%`],
                      ["Relative volume", `${observation.volume.toFixed(2)}×`],
                      [
                        "Sample sector",
                        instrument?.etf
                          ? "Not comparable (ETF)"
                          : `${observation.sectorChange.toFixed(2)}%`,
                      ],
                      ["Sample basket", `${observation.marketChange.toFixed(2)}%`],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-xs text-muted-foreground">{label}</dt>
                        <dd className="mt-1 text-sm font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="text-xs text-muted-foreground">
                    {observation.sector} · {volumeObservation?.shares.toLocaleString("en-AU")}{" "}
                    sample shares versus {volumeObservation?.averageShares.toLocaleString("en-AU")}{" "}
                    prior 20-close average. Fictional evidence only—not a recommendation.
                  </p>
                  <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm font-semibold">
                      Investigation checklist · record what you considered
                    </legend>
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
                          onChange={(e) =>
                            setEvidence((old) =>
                              e.target.checked
                                ? [...old, item]
                                : old.filter((value) => value !== item),
                            )
                          }
                        />
                        {item}
                      </Label>
                    ))}
                  </fieldset>
                  <p className="text-xs text-muted-foreground">
                    {evidence.length}/4 checks recorded. Unchecked items remain uncertainties to
                    address in your thesis. A checklist does not validate an investment.
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/radar">
                      Revisit ASX Radar
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              ) : null}
              <div className="space-y-2">
                <Label htmlFor="order-quadrant">Observed Radar quadrant</Label>
                <select
                  id="order-quadrant"
                  required
                  value={selectedQuadrant}
                  onChange={(e) => setQuadrant(e.target.value)}
                  className="min-h-9 w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
                >
                  <option value="">Choose a quadrant</option>
                  {QUADRANTS.map((q) => (
                    <option key={q}>{q}</option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  {code} sample observation:{" "}
                  {quadrant(instrument?.change ?? 0, instrument?.volume ?? 1)}. A description, not a
                  recommendation.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="thesis">Your one-sentence thesis</Label>
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Thesis evidence starters"
                >
                  {THESIS_STARTERS.map((item) => (
                    <Button
                      key={item.key}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-auto min-h-9 whitespace-normal"
                      onClick={() =>
                        setThesis((old) =>
                          appendThesis(old, thesisPhrase(code, state.day, item.key)),
                        )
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
                  maxLength={500}
                  value={thesis}
                  onChange={(e) => setThesis(e.target.value)}
                  placeholder="State an observation, acknowledge uncertainty and explain what you will review."
                />
                <Button type="button" variant="ghost" className="mt-2 h-auto whitespace-normal text-tone-teal" onClick={() => requestCoach("Check My $10k Sandbox Diversification", 2, code)}>Ask Equity Coach about portfolio balance<ArrowRight className="size-4" /></Button>
              </div>
              {formError ? (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {formError}
                </p>
              ) : null}
              <Button type="submit" disabled={!ready}>
                <Plus />
                Queue demo order
              </Button>
            </form>
          </section>
          <section className="border-t pt-5">
            <h2 className="text-xl font-bold">Order & thesis log</h2>
            {state.orders.length ? (
              <ul className="mt-3 space-y-3">
                {[...state.orders].reverse().map((o) => (
                  <li key={o.id} className="rounded-lg border bg-card p-4">
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="font-semibold">
                        {o.side === "buy" ? "Buy" : "Sell"} {o.quantity} {o.code}
                      </p>
                      <span className="text-sm font-semibold text-primary">
                        {o.status}
                        {o.fillPrice === undefined ? "" : ` · ${money(o.fillPrice)}`}
                      </span>
                    </div>
                    <p className="mt-2 text-sm">{o.thesis}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {o.quadrant} · Queued {sessionLabel(o.placedDay)}
                    </p>
                    {o.reason ? <p className="mt-2 text-sm text-destructive">{o.reason}</p> : null}
                    {o.status === "pending" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() =>
                          setState((old) => ({
                            ...old,
                            orders: old.orders.map((item) =>
                              item.id === o.id ? { ...item, status: "cancelled" } : item,
                            ),
                          }))
                        }
                      >
                        <X />
                        Cancel order
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No orders yet. Your reasoning will appear here alongside each order.
              </p>
            )}
          </section>
          <Button asChild variant="outline">
            <Link to="/equityed">
              Review your mission
              <ArrowRight />
            </Link>
          </Button>
        </TabsContent>
        <TabsContent value="journal" className="mt-5">
          <ThesisJournal />
        </TabsContent>
      </Tabs>
    </div>
  );
}
