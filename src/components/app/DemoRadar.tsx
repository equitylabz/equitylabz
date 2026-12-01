import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  Layers,
  ChartNoAxesCombined,
  GitCompareArrows,
  Plus,
  Minus,
  RotateCcw,
  Search,
} from "lucide-react";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { RadarChart } from "./RadarChart";
import { QUADRANTS, money, sessionLabel } from "@/lib/demo-market";
import {
  companyPoints,
  comparisonPoints,
  holdingChange,
  marketPoint,
  pointHistory,
  pointQuadrant,
  radarQuote,
  sectorPoints,
  topActive,
} from "@/lib/demo-radar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

type Mode = "holdings" | "active" | "sectors" | "compare";
const modes = [
  { value: "holdings", label: "My stocks", icon: BriefcaseBusiness },
  { value: "active", label: "Top 40 · sample", icon: ChartNoAxesCombined },
  { value: "sectors", label: "Sectors", icon: Layers },
  { value: "compare", label: "Compare", icon: GitCompareArrows },
] as const;
const percent = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

export function RadarDemo() {
  const { state, setState, ready, setTradeCode } = useDemo();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("holdings");
  const [replay, setReplay] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const [compare, setCompare] = useState("BHP");
  const [search, setSearch] = useState("");
  const [trails, setTrails] = useState(5);
  const day = replay ?? state.day;
  const held = Object.entries(state.holdings)
    .filter(([, qty]) => qty > 0)
    .map(([c]) => c);
  const codes = [...new Set([...state.watchlist, ...held])];
  const active = topActive(day);
  const sectors = sectorPoints(day);
  const personal = codes.flatMap((code) => {
    const q = radarQuote(code, day);
    return q ? [q] : [];
  });
  const points =
    mode === "sectors"
      ? sectors
      : mode === "compare"
        ? comparisonPoints(compare, day)
        : mode === "active"
          ? active.filter((p) =>
              `${p.code} ${p.name} ${p.sector}`.toLowerCase().includes(search.toLowerCase()),
            )
          : personal;
  const chosen = points.find((p) => p.code === selected) ?? points[0];
  const isCompany = chosen ? companyPoints(day).some((p) => p.code === chosen.code) : false;
  const isInstrument = chosen ? radarQuote(chosen.code, day) !== undefined : false;
  const history = chosen ? pointHistory(chosen, 5) : [];
  const breadth = companyPoints(day);
  const rising = breadth.filter((p) => p.change > 0).length;
  const falling = breadth.filter((p) => p.change < 0).length;
  const leading = [...sectors].sort((a, b) => b.change - a.change)[0];
  const lagging = [...sectors].sort((a, b) => a.change - b.change)[0];
  const saved = chosen ? state.watchlist.includes(chosen.code) : false;
  const sinceBuy =
    chosen && held.includes(chosen.code) ? holdingChange(state, chosen.code) : undefined;
  function switchMode(next: Mode) {
    setMode(next);
    setSelected("");
  }
  function toggleWatchlist() {
    if (!chosen) return;
    setState((old) => ({
      ...old,
      watchlist: old.watchlist.includes(chosen.code)
        ? old.watchlist.filter((c) => c !== chosen.code)
        : [...old.watchlist, chosen.code],
    }));
  }
  return (
    <div className="space-y-5">
      <PageHeader
        title="ASX Radar"
        intro="Notice → investigate → decide → review · Describes behaviour, never predicts it"
      />
      <div className="border-y py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">Illustrative close · {sessionLabel(day)}</p>
          <span className="text-xs font-semibold text-gold-foreground">
            FICTIONAL DATA · NOT AN ASX FEED
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          40 company examples, not a verified ASX ranking or constituent list. Prices, volume,
          history and sector moves are generated for classroom practice.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-b pb-4 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Sample breadth</dt>
          <dd className="mt-1 text-sm font-semibold">
            <span className="text-primary">{rising} up</span> /{" "}
            <span className="text-destructive">{falling} down</span> / {40 - rising - falling} flat
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Sample basket</dt>
          <dd className="mt-1 text-sm font-semibold">{percent(marketPoint(day).change)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Leading sector</dt>
          <dd className="mt-1 text-sm font-semibold">
            {leading?.name} <span className="text-primary">{percent(leading?.change ?? 0)}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Lagging sector</dt>
          <dd className="mt-1 text-sm font-semibold">
            {lagging?.name}{" "}
            <span className="text-destructive">{percent(lagging?.change ?? 0)}</span>
          </dd>
        </div>
      </dl>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Radar view">
        {modes.map((m) => (
          <Button
            key={m.value}
            variant={mode === m.value ? "default" : "outline"}
            aria-pressed={mode === m.value}
            onClick={() => switchMode(m.value)}
            className="h-auto min-h-10 whitespace-normal px-2"
          >
            <m.icon className="shrink-0" />
            {m.label}
          </Button>
        ))}
      </div>
      {mode === "active" ? (
        <div className="space-y-2">
          <Label htmlFor="radar-search">Top 40 most active · ranked by sample traded value</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="radar-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter company or sector"
              className="pl-9"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Traded value = closing price × shares traded (a classroom approximation). Activity
            measures attention, not quality or a reason to buy.
          </p>
        </div>
      ) : null}
      {mode === "compare" ? (
        <div className="space-y-2">
          <Label htmlFor="radar-compare">Company against its sector and the sample market</Label>
          <select
            id="radar-compare"
            value={compare}
            onChange={(e) => {
              setCompare(e.target.value);
              setSelected(e.target.value);
            }}
            className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
          >
            {breadth.map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} · {p.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      {mode === "sectors" || mode === "compare" ? (
        <p className="text-xs text-muted-foreground">
          Sector and basket price moves are equal-weight averages of these sample companies—not
          official indices. Relative volume = total sample shares / their combined prior 20-close
          average. Sector membership is illustrative; ETF volumes are excluded.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Trail length" className="flex flex-wrap gap-1">
          {[0, 5, 10].map((n) => (
            <Button
              key={n}
              size="sm"
              variant={trails === n ? "secondary" : "ghost"}
              aria-pressed={trails === n}
              onClick={() => setTrails(n)}
            >
              {n ? `${n} closes` : "No trails"}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          ● Latest close · outlined dot = held · fading trail = older closes
        </p>
      </div>
      {points.length ? (
        <RadarChart
          points={points}
          selected={chosen?.code ?? ""}
          onSelect={setSelected}
          trails={trails}
          held={held}
        />
      ) : (
        <section className="border-y py-8">
          <h2 className="text-xl font-bold">
            {mode === "active" ? "No matching company" : "Your companies, your questions"}
          </h2>
          <p className="my-3 text-sm text-muted-foreground">
            {mode === "active"
              ? "Try another company name or sector."
              : "Add companies to your watchlist, or explore the sample Top 40 before forming a thesis."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                switchMode("active");
              }}
            >
              Explore sample Top 40
              <ArrowRight />
            </Button>
            <Button asChild>
              <Link to="/watchlist">
                Open Watchlist
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      )}
      {chosen ? (
        <section className="border-y py-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{chosen.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {isInstrument ? `${chosen.code} · ${chosen.sector}` : "Sample aggregate"}
                {held.includes(chosen.code)
                  ? " · Held in portfolio"
                  : saved
                    ? " · On watchlist"
                    : ""}
              </p>
            </div>
            <p className="text-sm font-semibold text-primary">{pointQuadrant(chosen)}</p>
          </div>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Daily movement", percent(chosen.change)],
              ["Relative volume", `${chosen.volume.toFixed(2)}× usual`],
              [
                isInstrument ? "Sample closing price" : "Constituents",
                isInstrument
                  ? money(chosen.price)
                  : `${chosen.code === "MARKET" ? 40 : breadth.filter((p) => p.sector === chosen.sector).length} companies`,
              ],
              ["Sample traded value", money(chosen.tradedValue)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-words text-base font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm">
            {chosen.shares.toLocaleString("en-AU")} shares traded versus{" "}
            {chosen.averageShares.toLocaleString("en-AU")} average over the prior 20 sample closes.
            Above 1× means busier than usual; it does not reveal why people traded.
          </p>
          {sinceBuy === undefined ? null : (
            <p className="text-sm font-semibold">
              {percent(sinceBuy)} versus your average filled buy price · current portfolio session,
              not replay · excludes realised returns and fees
            </p>
          )}
          <div className="border-l-2 border-gold pl-3">
            <h3 className="text-sm font-bold">Investigate before deciding</h3>
            <p className="mt-1 text-sm">
              {chosen.change >= 0 ? "Price rose" : "Price fell"} on{" "}
              {chosen.volume >= 1 ? "above-average" : "below-average"} volume. What company
              disclosure might explain this? Is the sector moving with it? What evidence challenges
              your interpretation?
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Price and volume cannot establish investor sentiment or prove money is rotating
              between sectors. Compare several closes and other evidence.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <caption className="mb-2 text-left font-semibold">
                Last five illustrative closes · momentum is a sequence, not one dot
              </caption>
              <thead>
                <tr>
                  <th className="py-2 pr-3">Session</th>
                  {history.map((p) => (
                    <th key={p.day} className="whitespace-nowrap px-2 font-normal">
                      {sessionLabel(p.day).replace(" 2026", "")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <th className="py-2 pr-3">Change</th>
                  {history.map((p) => (
                    <td key={p.day} className="px-2">
                      {percent(p.change)}
                    </td>
                  ))}
                </tr>
                <tr className="border-t">
                  <th className="py-2 pr-3">Volume</th>
                  {history.map((p) => (
                    <td key={p.day} className="px-2">
                      {p.volume.toFixed(2)}×
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {isInstrument ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={!ready} onClick={toggleWatchlist}>
                {saved ? <Minus /> : <Plus />}
                {saved ? "Remove from watchlist" : "Add to watchlist"}
              </Button>
              {isCompany ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setCompare(chosen.code);
                    switchMode("compare");
                  }}
                >
                  <GitCompareArrows />
                  Compare sector & market
                </Button>
              ) : null}
              <Button
                disabled={!ready || day !== state.day}
                onClick={() => {
                  setTradeCode(chosen.code);
                  navigate({ to: "/portfolio" });
                }}
              >
                <ArrowRight />
                Investigate a practice order
              </Button>
              {day !== state.day ? (
                <p className="w-full text-xs text-muted-foreground">
                  Return to the portfolio session before opening an order. Historical observations
                  are not today's price.
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
      {points.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="mb-3 text-left font-semibold">
              {mode === "active"
                ? `${points.length} of 40 sample companies · traded-value ranking`
                : mode === "sectors"
                  ? "11 sectors · sample rotation comparison"
                  : mode === "compare"
                    ? "Company / sector / market comparison"
                    : "Watchlist & holdings"}
            </caption>
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                {mode === "active" ? <th className="p-2">Rank</th> : null}
                <th className="p-2">Instrument / sector</th>
                <th className="p-2">Change</th>
                <th className="p-2">Volume</th>
                {mode === "active" ? <th className="p-2">Traded value</th> : null}
                <th className="p-2">Inspect</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr
                  key={p.code}
                  className={chosen?.code === p.code ? "border-b bg-secondary" : "border-b"}
                >
                  {mode === "active" ? (
                    <td className="p-2">{active.findIndex((a) => a.code === p.code) + 1}</td>
                  ) : null}
                  <td className="p-2">
                    <p className="font-semibold">{p.code}</p>
                    <p className="text-xs text-muted-foreground">{p.name}</p>
                    <div className="mt-1 flex gap-2 text-primary">
                      {held.includes(p.code) ? (
                        <BriefcaseBusiness className="size-3" aria-label="Held" />
                      ) : null}
                      {state.watchlist.includes(p.code) ? (
                        <Eye className="size-3" aria-label="Watched" />
                      ) : null}
                    </div>
                  </td>
                  <td
                    className={`whitespace-nowrap p-2 ${p.change >= 0 ? "text-primary" : "text-destructive"}`}
                  >
                    {percent(p.change)}
                  </td>
                  <td className="p-2">{p.volume.toFixed(2)}×</td>
                  {mode === "active" ? (
                    <td className="whitespace-nowrap p-2">{money(p.tradedValue)}</td>
                  ) : null}
                  <td className="p-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Inspect ${p.code}`}
                      title={`Inspect ${p.code}`}
                      onClick={() => setSelected(p.code)}
                    >
                      <Search />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <section className="space-y-3 border-t pt-4">
        <Label htmlFor="radar-replay">Replay · {sessionLabel(day)}</Label>
        <Slider
          id="radar-replay"
          aria-label="Illustrative replay session"
          min={-9}
          max={state.day}
          step={1}
          value={[day]}
          onValueChange={(values) => {
            const value = values[0];
            if (value !== undefined) setReplay(value);
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{sessionLabel(-9)}</span>
          <span>{sessionLabel(state.day)}</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Fictional historical closes—not observed history or a forecast. Replay never advances
          orders.
        </p>
        <Button variant="ghost" size="sm" onClick={() => setReplay(null)}>
          <RotateCcw />
          Return to portfolio session
        </Button>
      </section>
      <section className="border-t pt-4">
        <h2 className="font-semibold">Reading the quadrants</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {QUADRANTS.map((q, i) => (
            <div key={q} className="text-sm">
              <h3 className="font-semibold text-primary">{q}</h3>
              <p className="mt-1 text-muted-foreground">
                {
                  [
                    "Rising price · above-average volume. Participation is higher, not proof of future gains.",
                    "Rising price · below-average volume. What evidence supports the move?",
                    "Falling price · below-average volume. Is it company-specific or market-wide?",
                    "Falling price · above-average volume. What disclosures or risks merit investigation?",
                  ][i]
                }
              </p>
            </div>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/equityed">
            Explore Module 5<ArrowRight />
          </Link>
        </Button>
      </section>
    </div>
  );
}
