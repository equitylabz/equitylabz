import { useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { DemoLink as Link } from "./DemoLink";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { useDemo } from "./DemoProvider";
import { RadarIllustration, RadarSectionHeader } from "./RadarVisuals";
import { RadarChart } from "./RadarChart";
import { MomentumDistribution } from "./MomentumDistribution";
import { RadarInformation } from "./RadarInformation";
import {
  RADAR_SECTORS,
  viewTop40,
  viewSector,
  viewEtfs,
  viewUniverse,
  viewQuote,
  tickerRadarContext,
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
} from "@/lib/conviction-radar";
import { ETF_CATEGORIES, WATCHLIST_ETFS } from "@/lib/watchlist-data";
import { sourceLabel, averageBuyPrice } from "@/lib/portfolio";
import { rotationCandidates, ROTATION_FILTERS, type RotationFilter } from "@/lib/conviction-lens";

type Mode = "top40" | "holdings" | "active" | "search" | "sectors" | "compare" | "etfs";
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
  const routeSearch = useSearch({ strict: false });
  const rotationFilter: RotationFilter = ROTATION_FILTERS.find(([value]) => value === routeSearch.rotation)?.[0] ?? "emerging";
  const tickerContext = tickerRadarContext(routeSearch.ticker ?? "", state.day);
  const requestedMode = routeSearch.radarMode;
  const mode: Mode = ["top40", "holdings", "active", "search", "sectors", "compare", "etfs"].includes(requestedMode ?? "")
    ? requestedMode as Mode : tickerContext?.radarMode === "etfs" ? "etfs" : tickerContext ? "sectors" : "top40";
  const [replay, setReplay] = useState<number | null>(null);
  const selected = routeSearch.ticker?.trim().toUpperCase() ?? "";
  const [compare, setCompare] = useState("BHP");
  const [search, setSearch] = useState("");
  const [informationOpen, setInformationOpen] = useState(false);
  const [informationSection, setInformationSection] = useState<"review" | "profile">("review");
  const sector = routeSearch.sector ?? tickerContext?.sector ?? "Financials";
  const [moving, setMoving] = useState(true);
  const [window, setWindow] = useState<RadarWindow>("1D");
  const etfCategory = ETF_CATEGORIES.some(([name]) => name === sector) ? sector : ETF_CATEGORIES[0][0];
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
  const categoryEtfs = WATCHLIST_ETFS.filter((item) => item.sector === etfCategory);
  const basePoints =
    mode === "etfs"
      ? connected
        ? feedRadarPoints(market.data, day, categoryEtfs.map((item) => item.code))
        : viewEtfs(etfCategory, day)
      : mode === "sectors"
          ? connected
            ? liveUniverse.filter((p) => p.sector === sector)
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
  const windowObservations = basePoints.map(p => windowObservation(p, window, connected, market.data.items[p.code]));
  const windowPoints = windowObservations.flatMap(o => o ? [o.point] : []);
  const missingWindowVolume = connected && windowObservations.some(o => o && !o.windowVolume);
  const quadrantPoints = missingWindowVolume ? windowObservations.flatMap(o => o?.windowVolume ? [o.point] : []) : windowPoints;
  const points = windowPoints;
  const rotationPeers = connected ? liveUniverse : [...viewUniverse(day), ...WATCHLIST_ETFS.flatMap(item => { const p = viewQuote(item.code,day); return p ? [p] : []; })];
  const researchCandidates = rotationCandidates(basePoints,rotationPeers,connected,market.data.items,window === "1Y" ? "1M" : window);
  const researchMatches = researchCandidates
    .filter(c => c.signals[rotationFilter]).map(c => c.point.code);
  const chosen = selected ? basePoints.find((p) => p.code === selected) : basePoints[0];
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
    setInformationSection("review");
    setInformationOpen(true);
  }
  function openProfile() {
    setInformationSection("profile");
    setInformationOpen(true);
  }
  function setSelected(ticker: string) {
    const group = mode === "etfs" ? etfCategory : sector;
    if (guest) navigate({ to: "/demo", search: prev => ({ ...prev, panel: "radar", ticker, radarMode: mode, sector: group }) });
    else navigate({ to: "/radar", search: prev => ({ ...prev, ticker, radarMode: mode, sector: group }) });
  }
  function focusRotation(ticker: string) {
    const context = tickerRadarContext(ticker, day);
    if (context) {
      if (guest) navigate({ to: "/demo", search: prev => ({ ...prev, panel: "radar", ...context }), hash: "rotation-lens" });
      else navigate({ to: "/radar", search: prev => ({ ...prev, ...context }), hash: "rotation-lens" });
    }
    const lens = document.getElementById("rotation-lens");
    lens?.focus({ preventScroll: true });
    lens?.scrollIntoView({ block: "start", behavior: "auto" });
  }
  function filterRotation(value: RotationFilter) {
    if (guest) navigate({ to: "/demo", search: prev => ({ ...prev, panel: "radar", rotation: value }) });
    else navigate({ to: "/radar", search: prev => ({ ...prev, rotation: value }) });
  }
  function switchMode(next: Mode, nextSector?: string) {
    setInformationOpen(false);
    if (guest) navigate({ to: "/demo", search: prev => ({ ...prev, panel: "radar", radarMode: next, ticker: undefined, sector: nextSector ?? sector }) });
    else navigate({ to: "/radar", search: prev => ({ ...prev, radarMode: next, ticker: undefined, sector: nextSector ?? sector }) });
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
    <div className="space-y-8 sm:space-y-10">
      <header className="radar-page-welcome grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border p-5 shadow-card sm:gap-6 sm:p-7">
        <div className="min-w-0">
          <span className="inline-flex rounded-full border border-tone-violet/20 bg-card/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-tone-violet">Your market research space</span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">ASX Conviction Radar</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">Notice → investigate → decide → review. Explore price and participation, then ask better questions—not predict the market.</p>
        </div>
        <RadarIllustration name="radar" priority className="size-24 sm:size-40" />
      </header>
      <div className="rounded-2xl border bg-card/80 p-4 sm:p-5">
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
      <dl aria-label="Market overview" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="radar-summary-tile bg-tone-emerald-soft">
          <RadarIllustration name="radar" className="mb-3 size-12" />
          <dt className="text-xs text-muted-foreground">
            {connected ? "Covered-ticker breadth" : "Sample breadth"}
          </dt>
          <dd className="mt-2 text-base font-bold">
            <span className="text-primary">{rising} up</span> /{" "}
            <span className="text-destructive">{falling} down</span> /{" "}
            {breadth.length - rising - falling} flat
          </dd>
        </div>
        <div className="radar-summary-tile bg-tone-violet-soft">
          <RadarIllustration name="rotation" className="mb-3 size-12" />
          <dt className="text-xs text-muted-foreground">
            {connected ? "Covered basket · equal weight" : "Sample basket"}
          </dt>
          <dd className="mt-2 text-base font-bold">
            {percent(
              connected
                ? aggregateFeedRadar(liveUniverse, "MARKET", "Covered basket", day).change
                : marketPoint(day).change,
            )}
          </dd>
        </div>
        <div className="radar-summary-tile bg-tone-sky-soft">
          <RadarIllustration name="expansion" className="mb-3 size-12" />
          <dt className="text-xs text-muted-foreground">Leading sector</dt>
          <dd className="mt-2 text-base font-bold">
            {leading?.name} <span className="text-primary">{percent(leading?.change ?? 0)}</span>
          </dd>
        </div>
        <div className="radar-summary-tile bg-tone-amber-soft">
          <RadarIllustration name="pressure" className="mb-3 size-12" />
          <dt className="text-xs text-muted-foreground">Lagging sector</dt>
          <dd className="mt-2 text-base font-bold">
            {lagging?.name}{" "}
            <span className="text-destructive">{percent(lagging?.change ?? 0)}</span>
          </dd>
        </div>
      </dl>
      <section className="space-y-5 rounded-3xl border bg-card p-4 shadow-card sm:p-6">
      <p className="text-xs font-extrabold uppercase tracking-widest text-tone-violet">Choose your view</p>
      <div className="radar-view-controls grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Radar view">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={["top40", "holdings", "active"].includes(mode) ? "default" : "outline"}
              className="min-h-11 whitespace-normal px-2"
            >
              <RadarIllustration name="radar" className="size-9" />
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
          <RadarIllustration name="search" className="size-9" />
          Search
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={mode === "sectors" ? "default" : "outline"}
              className="min-h-11 whitespace-normal px-2"
            >
              <RadarIllustration name={mode === "sectors" ? sector : "sectors"} className="size-9" />
              <span>{mode === "sectors" ? sectorLabel(sector) : "Sectors"}</span>
              <ChevronDown className="size-3 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Eight classroom groups</DropdownMenuLabel>
            {RADAR_SECTORS.map((name) => (
              <DropdownMenuItem
                key={name}
                onSelect={() => {
                  switchMode("sectors", name);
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
          <RadarIllustration name="rotation" className="size-9" />
          Compare
        </Button>
      </div>
      <div className="radar-view-controls grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label="Classroom universe">
        <Button
          variant={mode === "holdings" ? "default" : "outline"}
          onClick={() => switchMode("holdings")}
        >
          <RadarIllustration name="portfolio" className="size-9" />
          My Portfolio & Watchlist
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant={mode === "etfs" ? "default" : "outline"} className="min-h-11 max-w-full">
              <RadarIllustration name={mode === "etfs" ? etfCategory : "etfs"} className="size-9" />
              <span className="min-w-0 whitespace-normal text-left">{mode === "etfs" ? etfCategory : "ASX ETFs"}</span>
              <ChevronDown className="size-3 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-w-[calc(100vw-2rem)]">
            <DropdownMenuLabel>Eight ETF categories</DropdownMenuLabel>
            {ETF_CATEGORIES.map(([name]) => (
              <DropdownMenuItem
                key={name}
                className="whitespace-normal"
                onSelect={() => {
                  switchMode("etfs", name);
                }}
              >
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {mode === "etfs" ? (
        <div className="space-y-2">
          <h2 className="text-lg font-bold">ASX ETFs · {etfCategory}</h2>
          <p className="text-sm text-muted-foreground">
            {ETF_CATEGORIES.find(([name]) => name === etfCategory)?.[1]}
          </p>
          <p className="text-xs text-muted-foreground">
            {connected
              ? `${basePoints.length} of ${categoryEtfs.length} category ETFs have supplied price and volume · ${points.length} shown for ${window}. Missing quotes are omitted, never replaced with sample data.`
              : `${points.length} category ETFs · fictional prices, volume and history.`}{" "}
            Categories describe exposure, not recommendations. Every ETF counts toward
            the 40% ETF target.
          </p>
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
      <section className="space-y-5 border-t pt-6">
        <RadarSectionHeader icon="radar" title="Explore the market" description="Map price direction against participation. Tap a ticker to inspect its evidence." />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Radar timeframe">
            {RADAR_WINDOWS.map((value) => (
              <Button
                key={value}
                variant={window === value ? "default" : "outline"}
                aria-pressed={window === value}
                onClick={() => setWindow(value)}
              >
                {value}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-3">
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
        <p className="text-xs text-muted-foreground">
          {connected && window !== "1D"
            ? `${window} dated price and volume observations. ${basePoints.length - quadrantPoints.length} instruments lack complete window evidence and are omitted from the quadrant; price-only observations remain in Covered observations.`
            : `${window} price direction × ${window === "1D" ? "last-close" : "sample window-average"} participation.`}{" "}

        </p>
      </section>
      {quadrantPoints.length ? (
        <RadarChart
          points={quadrantPoints}
          selected={selected}
          window={window}
          onSelect={inspect}
          held={held}
          moving={moving}
          researchMatches={researchMatches}
        />
      ) : (
        <section className="border-y py-8">
          <h2 className="text-xl font-bold">
            {window !== "1D"
              ? `${window} history unavailable`
              : mode === "etfs"
                ? "ETF quotes unavailable"
                : mode === "search"
                ? "No matching company"
                : "Your companies, your questions"}
          </h2>
          <p className="my-3 text-sm text-muted-foreground">
            {mode === "etfs" && window === "1D"
              ? "The connected close does not supply usable price and volume for this category yet. Choose another ETF category or return after the nightly update."
              : mode === "search"
              ? "Try another company name or sector."
              : window !== "1D"
                ? "Complete dated price and volume evidence is unavailable for this window. Price-only observations remain below; choose 1D to inspect the last close."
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
      </section>
      <MomentumDistribution candidates={researchCandidates} loading={market.loading && !connected} selected={selected || chosen?.code || ""} onFocus={setSelected} onSelect={inspect} onProfile={openProfile} connected={connected} quotes={market.data.items} window={window === "1Y" ? "1M" : window} onWindowChange={setWindow} filter={rotationFilter} onFilterChange={filterRotation} />
      <RadarInformation
        key={chosen?.code ?? "empty"}
        point={chosen}
        open={informationOpen}
        onOpenChange={setInformationOpen}
        onRotation={focusRotation}
        initialSection={informationSection}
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
          setTradeCode(chosen.code);
          setInformationOpen(false);
          if (guest) navigate({ to: "/demo", search: { panel: "portfolio" }, hash: "order-ticket" });
          else navigate({ to: "/portfolio", hash: "order-ticket" });
        }}
        comparisonPoints={connected ? liveUniverse : viewUniverse(day)}
        quoteFor={connected ? (code: string) => market.data.items[code] : undefined}
      />
      {points.length ? (
        <details className="group rounded-xl border bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-3"><RadarIllustration name="observations" className="size-12" /><span>Covered observations <span className="font-normal text-muted-foreground">({points.length})</span></span></span>
            <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="overflow-x-auto border-t p-4">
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
                        : mode === "etfs"
                          ? `${etfCategory} · sample ETFs`
                          : mode === "search"
                          ? "Search results · classroom universe"
                          : "Watchlist & holdings"}
            </caption>
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                {mode === "active" ? <th className="p-2">Rank</th> : null}
                <th className="p-2">Instrument / sector</th>
                <th className="p-2">{window} change</th>
                <th className="p-2">{window} volume</th>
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
                  <td className="p-2">{windowObservations.find(o => o?.point.code === p.code)?.windowVolume ? `${p.volume.toFixed(2)}×` : "Unavailable"}</td>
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
        </details>
      ) : null}
      <section className="space-y-5 rounded-3xl border bg-card p-5 shadow-card sm:p-6">
        <RadarSectionHeader icon="replay" title="Illustrative replay" description="Explore a classroom example of changing market behaviour. This is not recorded market history." />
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
      <section className="space-y-6 rounded-3xl border bg-card p-5 shadow-card sm:p-6">
        <RadarSectionHeader icon="search" title="Reading the quadrants" description="Four patterns, four questions. Price and volume describe behaviour—not what happens next." />
        <div className="grid gap-4 sm:grid-cols-2">
          {QUADRANTS.map((q, i) => (
            <div key={q} className={`radar-pattern-card radar-${["expansion", "drift", "consolidation", "pressure"][i]} grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border p-4 text-sm`}>
              <RadarIllustration name={["expansion", "drift", "consolidation", "pressure"][i] ?? "radar"} className="size-16 sm:size-20" />
              <div><h3 className="quadrant-ink text-base font-extrabold">{q}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {
                  [
                    "Rising price · above-average volume. Participation is higher, not proof of future gains.",
                    "Rising price · below-average volume. What evidence supports the move?",
                    "Falling price · below-average volume. Is it company-specific or market-wide?",
                    "Falling price · above-average volume. What disclosures or risks merit investigation?",
                  ][i]
                }
              </p></div>
            </div>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/equityed">
            Explore Module 4<ArrowRight />
          </Link>
        </Button>
      </section>
    </div>
  );
}
