import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { DemoLink as Link } from "./DemoLink";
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
  RotateCcw,
  Search,
} from "lucide-react";
import { useDemo } from "./DemoProvider";
import { PageHeader } from "./Page";
import { RadarChart } from "./RadarChart";
import { MomentumDistribution } from "./MomentumDistribution";
import { RadarInformation } from "./RadarInformation";
import {
  RADAR_SECTORS,
  viewTop40,
  viewSector,
  viewUniverse,
  viewQuote,
} from "@/lib/radar-view-data";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { INSTRUMENTS, QUADRANTS, money, sessionLabel } from "@/lib/demo-market";
import {
  companyPoints,
  comparisonPoints,
  holdingChange,
  marketPoint,
  radarQuote,
  sectorPoints,
  topActive,
} from "@/lib/demo-radar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";
import { feedRadarPoints, aggregateFeedRadar } from "@/lib/feed-radar";
import {
  RADAR_WINDOWS,
  windowObservation,
  type RadarWindow,
  type RadarSize,
} from "@/lib/conviction-radar";
import { WATCHLIST_ITEMS, isCoreEtf } from "@/lib/watchlist-data";
import { momentumGroups, quadrantIndex } from "@/lib/radar-view-data";
import { WatchlistOrderDialog } from "./WatchlistOrderDialog";
import { sourceLabel, averageBuyPrice } from "@/lib/portfolio";

type Mode = "top40" | "holdings" | "active" | "search" | "sectors" | "compare" | "leaders" | "gics";
const sectorLabel = (sector: string) =>
  sector === "Information Technology"
    ? "Technology"
    : sector === "Health Care"
      ? "Healthcare"
      : sector;
const percent = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;

export function RadarDemo() {
  const { state, setState, ready, setTradeCode, guest } = useDemo();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("top40");
  const [replay, setReplay] = useState<number | null>(null);
  const [selected, setSelected] = useState("");
  const [compare, setCompare] = useState("BHP");
  const [search, setSearch] = useState("");
  const [informationOpen, setInformationOpen] = useState(false);
  const [sector, setSector] = useState<string>("Financials");
  const [moving, setMoving] = useState(true);
  const [window, setWindow] = useState<RadarWindow>("1D");
  const [sizeBy, setSizeBy] = useState<RadarSize>("cap");
  const [quadrantFilter, setQuadrantFilter] = useState<number | null>(null);
  const [gicsSector, setGicsSector] = useState("");
  const [orderOpen, setOrderOpen] = useState(false);
  const day = replay ?? state.day;
  const market = useMarketFeed("watchlist", sampleWatchlistFeed(state.day), isWatchlistFeed);
  const connected = replay === null && market.source !== "sample";
  const liveUniverse = feedRadarPoints(market.data, day, Object.keys(market.data.items));
  const held = Object.entries(state.holdings)
    .filter(([, qty]) => qty > 0)
    .map(([c]) => c);
  const codes = [...new Set([...state.watchlist, ...held])];
  const active = connected
    ? [...liveUniverse].sort((a, b) => b.tradedValue - a.tradedValue).slice(0, 40)
    : topActive(day);
  const sectors = connected
    ? [...new Set(liveUniverse.map((p) => p.sector))].map((sector) =>
        aggregateFeedRadar(
          liveUniverse.filter((p) => p.sector === sector),
          sector,
          sector,
          day,
        ),
      )
    : sectorPoints(day);
  const personal = codes.flatMap((code) => {
    const q = connected ? liveUniverse.find((p) => p.code === code) : viewQuote(code, day);
    return q ? [q] : [];
  });
  const capRanked = connected
    ? feedRadarPoints(
        market.data,
        day,
        viewTop40(day).map((p) => p.code),
      )
    : viewTop40(day);
  const searchMatches = (connected ? liveUniverse : viewUniverse(day)).filter((p) =>
    `${p.code} ${p.name} ${p.sector}`.toLowerCase().includes(search.toLowerCase()),
  );
  const studyCodes = [
    ...new Set([
      ...INSTRUMENTS.filter((p) => !p.etf || isCoreEtf(p.code)).map((p) => p.code),
      ...companyPoints(day).map((p) => p.code),
    ]),
  ];
  const study = connected
    ? feedRadarPoints(market.data, day, studyCodes)
    : studyCodes.flatMap((code) => {
        const p = viewQuote(code, day);
        return p ? [p] : [];
      });
  const basePoints =
    mode === "leaders"
      ? study
      : mode === "gics"
        ? study.filter((p) => !isCoreEtf(p.code) && (!gicsSector || p.sector === gicsSector))
        : mode === "sectors"
          ? connected
            ? feedRadarPoints(
                market.data,
                day,
                viewSector(sector, day).map((p) => p.code),
              )
            : viewSector(sector, day)
          : mode === "compare"
            ? connected
              ? [
                  liveUniverse.find((p) => p.code === compare),
                  sectors.find(
                    (p) => p.sector === liveUniverse.find((c) => c.code === compare)?.sector,
                  ),
                  aggregateFeedRadar(liveUniverse, "MARKET", "Covered company basket", day),
                ].filter((p): p is NonNullable<typeof p> => p !== undefined)
              : comparisonPoints(compare, day)
            : mode === "active"
              ? active
              : mode === "search"
                ? searchMatches.slice(0, 40)
                : mode === "top40"
                  ? capRanked
                  : personal;
  const windowPoints = basePoints.flatMap((p) => {
    const observation = windowObservation(p, window, connected, market.data.items[p.code]);
    return observation ? [observation.point] : [];
  });
  const points =
    quadrantFilter === null
      ? windowPoints
      : windowPoints.filter((p) => quadrantIndex(p) === quadrantFilter);
  const groups = momentumGroups(windowPoints);
  const chosen = basePoints.find((p) => p.code === selected) ?? basePoints[0];
  const isInstrument = chosen ? INSTRUMENTS.some((p) => p.code === chosen.code) : false;
  const holdingPrices = Object.fromEntries(
    held.flatMap((code) => {
      const price = connected ? market.data.items[code]?.price : viewQuote(code, day)?.price;
      return price === undefined ? [] : [[code, price]];
    }),
  );
  const holdingValues = Object.fromEntries(
    held.map((code) => [code, (holdingPrices[code] ?? 0) * (state.holdings[code] ?? 0)]),
  );
  const completeHoldings = held.every((code) => holdingPrices[code] !== undefined);
  const equity = state.cash + Object.values(holdingValues).reduce((a, b) => a + b, 0);
  const sizeValues = Object.fromEntries(
    points.map((p) => [
      p.code,
      sizeBy === "volume"
        ? p.volume
        : sizeBy === "weight"
          ? equity > 0 && completeHoldings
            ? ((holdingValues[p.code] ?? 0) / equity) * 100
            : 0
          : connected
            ? (market.data.items[p.code]?.financials?.marketCap ?? undefined)
            : (viewQuote(p.code, day)?.sampleCapBn ??
                WATCHLIST_ITEMS.find((i) => i.code === p.code)?.marketCapBn ??
                0) * 1e9,
    ]),
  );
  const selectedItem = WATCHLIST_ITEMS.find((p) => p.code === chosen?.code) ?? null;
  const selectedQuote = chosen
    ? connected
      ? (market.data.items[chosen.code] ?? null)
      : (sampleWatchlistFeed(day).items[chosen.code] ?? null)
    : null;
  const breadth = connected ? liveUniverse : companyPoints(day);
  const rising = breadth.filter((p) => p.change > 0).length;
  const falling = breadth.filter((p) => p.change < 0).length;
  const leading = [...sectors].sort((a, b) => b.change - a.change)[0];
  const lagging = [...sectors].sort((a, b) => a.change - b.change)[0];
  const saved = chosen ? state.watchlist.includes(chosen.code) : false;
  const sinceBuy =
    chosen && held.includes(chosen.code)
      ? connected
        ? (() => {
            const price = averageBuyPrice(state, chosen.code);
            return price ? (chosen.price / price - 1) * 100 : undefined;
          })()
        : holdingChange(state, chosen.code)
      : undefined;
  function inspect(code: string) {
    setSelected(code);
    setInformationOpen(true);
  }
  function switchMode(next: Mode) {
    setInformationOpen(false);
    setMode(next);
    setSelected("");
    setQuadrantFilter(null);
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
        title="ASX Conviction Radar"
        intro="Notice → investigate → decide → review · Describes behaviour, never predicts it"
      />
      <div className="border-y py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">
            {connected
              ? `Connected close · ${market.data.closeDate}`
              : `Illustrative close · ${sessionLabel(day)}`}
          </p>
          <span className="text-xs font-semibold text-gold-foreground">
            {connected
              ? `${sourceLabel(market.source)} · COVERED TICKERS ONLY`
              : "FICTIONAL DATA · NOT AN ASX FEED"}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {connected
            ? "Price and volume use the connected close. Missing tickers are omitted, not filled with sample prices. The Top 40 and sector baskets remain classroom selections, not verified market-cap rankings."
            : "Classroom sample only—not the actual ASX Top 40. Market caps, prices, volume and history are fictional."}{" "}
          Eight teaching groups include Mining separately from Materials; these are not official
          index classifications.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-b pb-4 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">
            {connected ? "Covered-ticker breadth" : "Sample breadth"}
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            <span className="text-primary">{rising} up</span> /{" "}
            <span className="text-destructive">{falling} down</span> /{" "}
            {breadth.length - rising - falling} flat
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">
            {connected ? "Covered basket · equal weight" : "Sample basket"}
          </dt>
          <dd className="mt-1 text-sm font-semibold">
            {percent(
              connected
                ? aggregateFeedRadar(liveUniverse, "MARKET", "Covered basket", day).change
                : marketPoint(day).change,
            )}
          </dd>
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
            <DropdownMenuLabel>
              Company universe · {connected ? "covered" : "sample"}
            </DropdownMenuLabel>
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
      <div className="flex flex-wrap gap-2" role="group" aria-label="Classroom universe">
        <Button
          variant={mode === "holdings" ? "default" : "outline"}
          onClick={() => switchMode("holdings")}
        >
          <BriefcaseBusiness />
          My Portfolio & Watchlist
        </Button>
        <Button
          variant={mode === "gics" ? "default" : "outline"}
          onClick={() => switchMode("gics")}
        >
          <Layers />
          11 GICS Sectors
        </Button>
        <Button
          variant={mode === "leaders" ? "default" : "outline"}
          onClick={() => switchMode("leaders")}
        >
          <ChartNoAxesCombined />
          ASX 100 Leaders
        </Button>
      </div>
      {mode === "leaders" || mode === "gics" ? (
        <p className="text-xs text-muted-foreground">
          ASX 100 study basket · {study.length} classroom instruments including broad core ETFs.
          Current S&P/ASX 100 membership and rankings are not verified; only covered tickers are
          shown.
        </p>
      ) : null}
      {mode === "gics" ? (
        <div className="space-y-2">
          <Label htmlFor="radar-gics">GICS sector lens · classroom classifications</Label>
          <select
            id="radar-gics"
            value={gicsSector}
            onChange={(e) => setGicsSector(e.target.value)}
            className="h-11 w-full rounded-md border bg-card px-3 text-sm"
          >
            <option value="">All sectors</option>
            {[
              "Communication Services",
              "Consumer Discretionary",
              "Consumer Staples",
              "Energy",
              "Financials",
              "Health Care",
              "Industrials",
              "Information Technology",
              "Materials",
              "Real Estate",
              "Utilities",
            ].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>
      ) : null}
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
            {searchMatches.length} matching {connected ? "covered" : "sample"} companies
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
            {connected
              ? `${points.length} covered tickers · classroom basket, not market-cap ranking`
              : "Fictional market-cap ranking · not verified"}
          </span>
        </div>
      ) : null}
      {mode === "active" ? (
        <p className="text-xs text-muted-foreground">
          Most active · covered classroom companies ranked by {connected ? "connected" : "sample"}{" "}
          traded value (price × shares traded). Attention is not a reason to buy.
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
          Sector and basket price moves are equal-weight averages of these{" "}
          {connected ? "covered" : "sample"} companies—not official indices. Relative volume = total
          shares / their combined prior 20-close average. Sector membership is illustrative; ETF
          volumes are excluded.
        </p>
      ) : null}
      <section className="space-y-4 border-t pt-5">
        <div>
          <h2 className="text-2xl font-bold">ASX Conviction Radar</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Mapping price direction against market participation · ASX 100 study and Core ETFs
          </p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Radar timeframe">
            {RADAR_WINDOWS.map((value) => (
              <Button
                key={value}
                variant={window === value ? "default" : "outline"}
                aria-pressed={window === value}
                onClick={() => {
                  setWindow(value);
                  setQuadrantFilter(null);
                }}
              >
                {value}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="space-y-1">
              <Label htmlFor="radar-size">Size by</Label>
              <select
                id="radar-size"
                value={sizeBy}
                onChange={(e) => setSizeBy(e.target.value as RadarSize)}
                className="h-10 rounded-md border bg-card px-3 text-sm"
              >
                <option value="cap">Market Cap</option>
                <option value="weight">My Portfolio Weight</option>
                <option value="volume">Relative Volume</option>
              </select>
            </div>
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
        </div>
        <div
          className="grid grid-cols-2 gap-2 lg:grid-cols-4"
          role="group"
          aria-label="Filter Radar quadrant"
        >
          {groups.map((group, index) => (
            <Button
              key={group.key}
              variant="outline"
              aria-pressed={quadrantFilter === index}
              data-active={quadrantFilter === index}
              className={`radar-${group.key} momentum-card h-auto min-h-24 items-start whitespace-normal p-3 text-left`}
              onClick={() => setQuadrantFilter((old) => (old === index ? null : index))}
            >
              <span className="flex w-full flex-col gap-2">
                <span className="quadrant-ink text-xs font-bold">{group.name}</span>
                <span className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold">{group.count}</span>
                  <span className="text-xs">{group.percentage.toFixed(0)}%</span>
                </span>
              </span>
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {connected && window !== "1D"
            ? `${window} supplied price window × last-close relative volume. Window-volume history is unavailable; this is not a multi-window conviction signal. ${basePoints.length - windowPoints.length} tickers lack sufficient dated history.`
            : `${window} price direction × ${window === "1D" ? "last-close" : "sample window-average"} participation.`}{" "}
          {sizeBy === "cap"
            ? connected
              ? "Market caps not supplied use equal minimum sizes; ETF assets are not company market caps."
              : "Market-cap sizes are fictional; ETFs use a minimum size."
            : sizeBy === "weight"
              ? "Holding rings mark current ownership; sizes show virtual allocation."
              : "Sizes show relative trading activity, not investor identity."}
        </p>
      </section>
      {points.length ? (
        <RadarChart
          points={points}
          selected={informationOpen ? selected : ""}
          sizeBy={sizeBy}
          sizeValues={sizeValues}
          window={window}
          onSelect={inspect}
          held={held}
          moving={moving}
        />
      ) : (
        <section className="border-y py-8">
          <h2 className="text-xl font-bold">
            {window !== "1D"
              ? `${window} history unavailable`
              : mode === "search"
                ? "No matching company"
                : "Your companies, your questions"}
          </h2>
          <p className="my-3 text-sm text-muted-foreground">
            {mode === "search"
              ? "Try another company name or sector."
              : window !== "1D"
                ? "No sufficient dated price history for this window. Choose 1D to inspect the last close."
                : quadrantFilter !== null
                  ? "No tickers in this quadrant. Select the quadrant again to clear the filter."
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
      <MomentumDistribution points={points} selected={chosen?.code ?? ""} onSelect={inspect} />
      <RadarInformation
        point={chosen}
        open={informationOpen}
        onOpenChange={setInformationOpen}
        held={held.includes(chosen?.code ?? "")}
        saved={saved}
        tradable={isInstrument}
        ready={ready}
        currentSession={replay === null}
        source={connected ? market.source : "sample"}
        closeDate={connected ? market.data.closeDate : sessionLabel(day)}
        quote={connected && chosen ? market.data.items[chosen.code] : undefined}
        holdingValues={completeHoldings ? holdingValues : undefined}
        cash={state.cash}
        sinceBuy={sinceBuy}
        onWatchlist={toggleWatchlist}
        onTrade={() => {
          if (!chosen || !isInstrument || !ready || replay !== null) return;
          if (selectedItem && selectedQuote) {
            setInformationOpen(false);
            setOrderOpen(true);
          } else {
            setTradeCode(chosen.code);
            if (guest) navigate({ to: "/demo", search: { panel: "portfolio" } });
            else navigate({ to: "/portfolio" });
          }
        }}
        onCompare={() => {
          if (!chosen) return;
          setCompare(chosen.code);
          switchMode("compare");
        }}
      />
      <WatchlistOrderDialog
        item={selectedItem}
        quote={selectedQuote}
        prices={Object.fromEntries(
          Object.entries(market.data.items).map(([code, q]) => [code, q.price]),
        )}
        open={orderOpen}
        onOpenChange={setOrderOpen}
        initialQuadrant={chosen ? QUADRANTS[quadrantIndex(chosen)] : undefined}
      />
      {points.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="mb-3 text-left font-semibold">
              {connected
                ? `${points.length} covered observations · ${market.data.closeDate}`
                : mode === "active"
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
                <th className="p-2">{window} change</th>
                <th className="p-2">{connected && window !== "1D" ? "1D volume" : "Volume"}</th>
                {mode === "active" ? <th className="p-2">Traded value</th> : null}
                {mode === "top40" || mode === "sectors" ? (
                  <th className="p-2">{connected ? "Market cap" : "Sample cap"}</th>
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
                      {connected
                        ? market.data.items[p.code]?.financials?.marketCap == null
                          ? "Not supplied"
                          : money(market.data.items[p.code]?.financials?.marketCap ?? 0)
                        : `$${viewQuote(p.code, day)?.sampleCapBn.toFixed(2)}bn`}
                    </td>
                  ) : null}
                  <td className="p-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Inspect ${p.code}`}
                      title={`Inspect ${p.code}`}
                      onClick={() => inspect(p.code)}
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
