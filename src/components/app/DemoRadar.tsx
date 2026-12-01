import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  Layers,
  ChartNoAxesCombined,
  ChevronDown,
  Pause,
  Play,
  GitCompareArrows,
  Plus,
  Minus,
  RotateCcw,
  Search,
} from "lucide-react";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { RadarChart } from "./RadarChart";
import { MomentumDistribution } from "./MomentumDistribution";
import {
  RADAR_SECTORS,
  viewTop40,
  viewSector,
  viewUniverse,
  viewQuote,
  viewHistory,
} from "@/lib/radar-view-data";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { QUADRANTS, money, sessionLabel } from "@/lib/demo-market";
import {
  companyPoints,
  comparisonPoints,
  holdingChange,
  marketPoint,
  pointQuadrant,
  radarQuote,
  sectorPoints,
  topActive,
} from "@/lib/demo-radar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

type Mode = "top40" | "holdings" | "active" | "search" | "sectors" | "compare";
const sectorLabel = (sector: string) =>
  sector === "Information Technology"
    ? "Technology"
    : sector === "Health Care"
      ? "Healthcare"
      : sector;
const percent = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

export function RadarDemo() {
  const { state, setState, ready, setTradeCode } = useDemo();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("top40");
  const [replay, setReplay] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const [compare, setCompare] = useState("BHP");
  const [search, setSearch] = useState("");
  const [trails, setTrails] = useState(0);
  const [sector, setSector] = useState<string>("Financials");
  const [moving, setMoving] = useState(true);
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
  const capRanked = viewTop40(day);
  const searchMatches = viewUniverse(day).filter((p) =>
    `${p.code} ${p.name} ${p.sector}`.toLowerCase().includes(search.toLowerCase()),
  );
  const points =
    mode === "sectors"
      ? viewSector(sector, day)
      : mode === "compare"
        ? comparisonPoints(compare, day)
        : mode === "active"
          ? active
          : mode === "search"
            ? searchMatches.slice(0, 40)
            : mode === "top40"
              ? capRanked
              : personal;
  const chosen = points.find((p) => p.code === selected) ?? points[0];
  const isCompany = chosen ? companyPoints(day).some((p) => p.code === chosen.code) : false;
  const isInstrument = chosen ? radarQuote(chosen.code, day) !== undefined : false;
  const history = chosen ? viewHistory(chosen, 5) : [];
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
          Classroom sample only—not the actual ASX Top 40. Market caps, prices, volume and history
          are fictional. Eight teaching groups include Mining separately from Materials; these are
          not official index classifications.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-b pb-4 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Sample breadth</dt>
          <dd className="mt-1 text-sm font-semibold">
            <span className="text-primary">{rising} up</span> /{" "}
            <span className="text-destructive">{falling} down</span> /{" "}
            {breadth.length - rising - falling} flat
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={["top40", "holdings", "active"].includes(mode) ? "default" : "outline"}
              className="min-h-11 whitespace-normal px-2"
            >
              <ChartNoAxesCombined />
              <span>
                {mode === "holdings"
                  ? "My stocks"
                  : mode === "active"
                    ? "Most active"
                    : "ASX Top 40"}
              </span>
              <ChevronDown className="size-3 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Company universe · sample</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => switchMode("top40")}>ASX Top 40</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => switchMode("holdings")}>My stocks</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => switchMode("active")}>Most active</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant={mode === "search" ? "default" : "outline"}
          aria-pressed={mode === "search"}
          onClick={() => switchMode("search")}
        >
          <Search />
          Search
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={mode === "sectors" ? "default" : "outline"}
              className="min-h-11 whitespace-normal px-2"
            >
              <Layers />
              <span>Sectors</span>
              <ChevronDown className="size-3 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Eight classroom groups</DropdownMenuLabel>
            {RADAR_SECTORS.map((name) => (
              <DropdownMenuItem
                key={name}
                onSelect={() => {
                  setSector(name);
                  switchMode("sectors");
                }}
              >
                {sectorLabel(name)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant={mode === "compare" ? "default" : "outline"}
          aria-pressed={mode === "compare"}
          onClick={() => switchMode("compare")}
        >
          <GitCompareArrows />
          Compare
        </Button>
      </div>
      {mode === "search" ? (
        <div className="space-y-2">
          <Label htmlFor="radar-search">Search classroom companies</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input
              id="radar-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ticker, company or sector"
              className="pl-9"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {searchMatches.length} matching sample companies
            {searchMatches.length > 40 ? " · showing first 40" : ""}
          </p>
        </div>
      ) : null}
      {mode === "top40" || mode === "sectors" ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">
            {mode === "sectors" ? `${sectorLabel(sector)} · Top 20` : "ASX Top 40"}
          </h2>
          <span className="text-xs text-muted-foreground">
            Fictional market-cap ranking · not verified
          </span>
        </div>
      ) : null}
      {mode === "active" ? (
        <p className="text-xs text-muted-foreground">
          Most active · 40 original classroom companies ranked by sample traded value (price ×
          shares traded). Attention is not a reason to buy.
        </p>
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
      {mode === "compare" ? (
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
          ● Exact close · connector = spaced ticker · dashed ring = held
        </p>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          Bubble motion is visual only; price and volume remain fixed at this close.
        </p>
        <Button
          variant="outline"
          size="icon"
          aria-label={moving ? "Pause bubble motion" : "Resume bubble motion"}
          title={moving ? "Pause bubble motion" : "Resume bubble motion"}
          onClick={() => setMoving((v) => !v)}
        >
          {moving ? <Pause /> : <Play />}
        </Button>
      </div>
      {points.length ? (
        <RadarChart
          points={points}
          selected={chosen?.code ?? ""}
          onSelect={setSelected}
          trails={trails}
          held={held}
          moving={moving}
        />
      ) : (
        <section className="border-y py-8">
          <h2 className="text-xl font-bold">
            {mode === "search" ? "No matching company" : "Your companies, your questions"}
          </h2>
          <p className="my-3 text-sm text-muted-foreground">
            {mode === "search"
              ? "Try another company name or sector."
              : "Add companies to your watchlist, or explore the sample Top 40 before forming a thesis."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                switchMode("top40");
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
      <MomentumDistribution points={points} selected={chosen?.code ?? ""} onSelect={setSelected} />
      {chosen ? (
        <section className="border-y py-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{chosen.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {`${chosen.code} · ${chosen.sector}`}
                {!isInstrument && viewQuote(chosen.code, day) ? " · Radar-only example" : ""}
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
                chosen.price > 0 ? "Sample closing price" : "Constituents",
                chosen.price > 0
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
      {!isInstrument && chosen && chosen.price > 0 ? (
        <p className="text-xs text-muted-foreground">
          This additional Radar example is for observation only. Practice orders and watchlist
          actions remain available for the original simulator companies.
        </p>
      ) : null}
      {points.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="mb-3 text-left font-semibold">
              {mode === "active"
                ? `${points.length} of 40 sample companies · traded-value ranking`
                : mode === "sectors"
                  ? `${sectorLabel(sector)} · 20 companies by fictional market cap`
                  : mode === "compare"
                    ? "Company / sector / market comparison"
                    : mode === "top40"
                      ? "40 companies · fictional market-cap ranking"
                      : mode === "search"
                        ? "Search results · classroom universe"
                        : "Watchlist & holdings"}
            </caption>
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                {mode === "active" ? <th className="p-2">Rank</th> : null}
                <th className="p-2">Instrument / sector</th>
                <th className="p-2">Change</th>
                <th className="p-2">Volume</th>
                {mode === "active" ? <th className="p-2">Traded value</th> : null}
                {mode === "top40" || mode === "sectors" ? (
                  <th className="p-2">Sample cap</th>
                ) : null}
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
                  {mode === "top40" || mode === "sectors" ? (
                    <td className="whitespace-nowrap p-2">
                      ${viewQuote(p.code, day)?.sampleCapBn.toFixed(2)}bn
                    </td>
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
