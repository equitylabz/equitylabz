import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, Bookmark, Check, ChevronDown, Search, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { isWatchlistFeed, sampleWatchlistFeed, type WatchlistFeedItem } from "@/lib/watchlist-feed";
import {
  COMPANY_SECTORS,
  EMPTY_WATCHLIST_FILTERS,
  ETF_CATEGORIES,
  WATCHLIST_COMPANIES,
  WATCHLIST_ETFS,
  WATCHLIST_ITEMS,
  matchesWatchlist,
  rangePosition,
  watchlistLearningTip,
  type WatchlistFilters,
  type WatchlistItem,
} from "@/lib/watchlist-data";
import { money } from "@/lib/demo-market";
import { sourceLabel, type FeedSource } from "@/lib/portfolio";
import { HOME_SANDBOX_RULES } from "@/lib/sandbox-rules";
import { WatchlistChart } from "./WatchlistChart";
import { WatchlistOrderDialog } from "./WatchlistOrderDialog";
import { CompanyEvidence } from "./CompanyEvidence";
import { BentoIcon } from "./BrandIcons";
import { PersonalTickerNews } from './PersonalTickerNews';

const FILTER_OPTIONS: { key: keyof WatchlistFilters; label: string }[] = [
  { key: "movers", label: "Biggest movers" },
  { key: "volume", label: "Highest volume" },
  { key: "dividends", label: "Dividend payers" },
  { key: "etfsOnly", label: "ETFs only" },
  { key: "saved", label: "My Watchlist" },
];

function DataBadge({ source }: { source: FeedSource }) {
  return <Badge variant="outline" className={source === "live" ? "border-home-up bg-home-up text-home-navy" : "bg-card"}>{source === "live" ? "LIVE via feed" : sourceLabel(source)}</Badge>;
}

export function WatchlistDemo() {
  const { state, setState, ready } = useDemo();
  const sample = useMemo(() => sampleWatchlistFeed(state.day), [state.day]);
  const feed = useMarketFeed("watchlist", sample, isWatchlistFeed);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<WatchlistFilters>(EMPTY_WATCHLIST_FILTERS);
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set(["Materials"]));
  const [selectedCode, setSelectedCode] = useState("BHP");
  const [orderItem, setOrderItem] = useState<WatchlistItem | null>(null);
  const getQuote = (item: WatchlistItem) => {
    const quote = feed.data.items[item.code] ?? sample.items[item.code];
    if (!quote) throw new Error(`Missing classroom quote for ${item.code}`);
    return quote;
  };
  const getSource = (item: WatchlistItem): FeedSource => feed.data.items[item.code] ? feed.source : "sample";
  const visible = WATCHLIST_ITEMS.filter((item) => matchesWatchlist(item, getQuote(item), search, filters, state.watchlist));
  const active = Boolean(search.trim()) || Object.values(filters).some(Boolean);
  const selected = WATCHLIST_ITEMS.find((item) => item.code === selectedCode) ?? WATCHLIST_ITEMS[0]!;
  const companyWatchlist = state.watchlist.filter((code) => WATCHLIST_COMPANIES.some((item) => item.code === code)).length;
  const portfolioCodes = new Set([
    ...Object.entries(state.holdings).filter(([, shares]) => shares > 0).map(([code]) => code),
    ...state.orders.filter((order) => order.status === "pending" && order.side === "buy").map((order) => order.code),
  ]);
  function clearAll() {
    setSearch("");
    setFilters(EMPTY_WATCHLIST_FILTERS);
    setOpenGroups(new Set(["Materials"]));
  }
  function toggleWatchlist(item: WatchlistItem) {
    const saved = state.watchlist.includes(item.code);
    setState((old) => ({ ...old, watchlist: saved ? old.watchlist.filter((code) => code !== item.code) : [...new Set([...old.watchlist, item.code])] }));
    toast.success(saved ? `${item.code} removed from your Watchlist` : `${item.code} added to your Watchlist`);
  }
  function renderGroup(title: string, blurb: string, items: WatchlistItem[], total: number) {
    const matches = items.filter((item) => visible.includes(item));
    if (!matches.length) return null;
    const open = active || openGroups.has(title);
    const move = matches.reduce((sum, item) => sum + getQuote(item).change, 0) / matches.length;
    return <section key={title} className="overflow-hidden rounded-2xl border bg-card shadow-card">
      <button type="button" className="flex min-h-20 w-full items-center justify-between gap-3 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5" aria-expanded={open} aria-controls={`group-${title.replace(/[^a-z0-9]/gi, "-")}`} onClick={() => setOpenGroups((old) => { const next = new Set(old); if (next.has(title)) next.delete(title); else next.add(title); return next; })}>
        <span><span className="flex flex-wrap items-center gap-2"><span className="font-display text-lg font-bold">{title}</span><span className="rounded-full bg-tone-emerald-soft px-2 py-1 text-[10px] font-bold text-primary">{active ? matches.length : total} {total === 4 ? "ETFs" : "companies"}</span></span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{blurb}</span></span>
        <span className="flex shrink-0 items-center gap-2"><span className={`text-sm font-bold ${move >= 0 ? "text-primary" : "text-destructive"}`}>{move >= 0 ? "+" : ""}{move.toFixed(2)}%</span><ChevronDown className={`size-5 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} /></span>
      </button>
      {open ? <div id={`group-${title.replace(/[^a-z0-9]/gi, "-")}`} className="grid gap-4 border-t p-3 sm:p-4 xl:grid-cols-2">
        {feed.loading ? Array.from({ length: Math.min(4, matches.length) }, (_, index) => <div key={index} className="h-[560px] animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" role="status" aria-label="Loading market card" />) : matches.map((item) => <WatchlistCard key={item.code} item={item} quote={getQuote(item)} source={getSource(item)} saved={state.watchlist.includes(item.code)} held={(state.holdings[item.code] ?? 0) > 0} pending={state.orders.some((order) => order.code === item.code && order.status === "pending" && order.side === "buy")} ready={ready} onSelect={() => setSelectedCode(item.code)} onToggle={() => toggleWatchlist(item)} onPortfolio={() => setOrderItem(item)} />)}
      </div> : null}
    </section>;
  }
  return <div className="space-y-5 pb-20">
    <div className="rounded-2xl border bg-card/95 p-3 shadow-card" aria-label="Your simulation summary">
      <div className="grid grid-cols-3 gap-2 text-center sm:gap-4">
        {[["Watchlist", state.watchlist.length, "saved"], ["Portfolio", portfolioCodes.size, "held + pending"], ["Virtual cash", money(state.cash), "available"]].map(([label, value, note]) => <div key={label} className="rounded-xl bg-tone-emerald-soft px-2 py-2"><p className="text-[10px] font-bold uppercase text-muted-foreground sm:text-xs">{label}</p><p className="mt-1 truncate font-mono text-sm font-bold tabular-nums sm:text-xl">{value}</p><p className="hidden text-[10px] text-muted-foreground sm:block">{note}</p></div>)}
      </div>
    </div>

    <section className="rounded-2xl bg-home-hero p-5 text-home-on-navy shadow-home-glow sm:p-7">
      <div className="flex flex-wrap items-center gap-2"><DataBadge source={feed.source} /><span className="text-xs text-home-on-navy-muted">{feed.data.closeDate}</span></div>
      {feed.source !== "sample" ? <p className="mt-2 text-xs text-home-on-navy-muted">{WATCHLIST_ITEMS.filter(i => feed.data.items[i.code]).length} of 128 instruments supplied · other cards are labelled SAMPLE.</p> : null}
      <div className="mt-4 flex items-start gap-4"><BentoIcon kind="watchlist" className="size-12 border-home-on-navy/20" /><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Discover. Question. Build your Watchlist.</h1></div>
      <span aria-hidden className="mt-3 block h-1 w-20 rounded-full bg-home-up shadow-home-glow" />
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-home-on-navy-muted">Search 64 companies and 64 ETFs across 16 learning categories. Compare evidence, write a thesis and practise without real money.</p>
      <div className="relative mt-5"><Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" /><Input type="search" aria-label="Search by company, ETF, ticker, sector or keyword" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try gold, bank, supermarket, rare earths or VAS…" className="h-14 rounded-xl border-2 bg-card pl-12 pr-12 text-base text-foreground" />{search ? <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-foreground"><X className="size-5" /></button> : null}</div>
      <p className="mt-3 text-xs leading-relaxed text-home-on-navy-muted">ASX 200 {feed.data.index.level.toLocaleString("en-AU")} · {feed.data.index.change >= 0 ? "+" : ""}{feed.data.index.change.toFixed(2)}%. {feed.source === "sample" ? "Labelled SAMPLE fallback: Thu 3 Dec 2026, 9,121.6, +0.61%." : feed.source === "cached" ? "Last valid saved feed; check the close date above." : "Valid payload received from the connected end-of-day feed."}</p>
    </section>

    <PersonalTickerNews feed={feed.data} source={feed.source} loading={feed.loading} />

    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Discovery filters">
      {FILTER_OPTIONS.map((option) => <Button key={option.key} type="button" variant={filters[option.key] ? "default" : "outline"} aria-pressed={filters[option.key]} onClick={() => setFilters((old) => ({ ...old, [option.key]: !old[option.key] }))} className="min-h-11">{option.label}</Button>)}
      <span role="status" className="ml-auto text-sm font-semibold">{visible.length} results</span>
      {active ? <Button type="button" variant="ghost" onClick={clearAll} className="min-h-11"><X />Clear</Button> : null}
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-y py-3"><p className="text-sm"><strong className="text-primary">Company comparison practice · {Math.min(3, companyWatchlist)}/3 companies</strong><br /><span className="text-muted-foreground">Compare three companies from different sectors; broad ETF core missions are in Portfolio.</span></p><Button asChild variant="outline"><DemoLink to="/equityed">Return to lesson<ArrowRight /></DemoLink></Button></div>

    {visible.length === 0 ? <section className="rounded-2xl border-2 border-dashed bg-card p-8 text-center"><Search className="mx-auto size-8 text-muted-foreground" /><h2 className="mt-3 text-xl font-bold">No matching discoveries</h2><p className="mt-2 text-sm text-muted-foreground">Try a different keyword or clear the filters. Waiting and investigating are valid choices.</p><Button className="mt-4" onClick={clearAll}>Clear search and filters</Button></section> : null}

    {!filters.etfsOnly && visible.some((item) => !item.etf) ? <section aria-labelledby="company-discovery-title" className="space-y-4"><div><h2 id="company-discovery-title" className="text-2xl font-bold">Companies</h2><p className="mt-1 text-sm text-muted-foreground">Eight sectors · eight companies in each · 64 total. Company prices and metrics are SAMPLE unless a card says otherwise.</p></div>{COMPANY_SECTORS.map(([title, blurb]) => renderGroup(title, blurb, WATCHLIST_COMPANIES.filter((item) => item.sector === title), 8))}</section> : null}

    {visible.some((item) => item.etf) ? <section aria-labelledby="etf-discovery-title" className="space-y-4"><div className="border-t pt-6"><h2 id="etf-discovery-title" className="text-2xl font-bold">ETFs by category</h2><p className="mt-1 text-sm text-muted-foreground">Eight categories · eight ETFs in each · 64 total. Broad core and focused satellite labels drive the classroom target.</p></div>{ETF_CATEGORIES.map(([title, blurb]) => renderGroup(title, blurb, WATCHLIST_ETFS.filter((item) => item.sector === title), 8))}</section> : null}

    <section aria-labelledby="watchlist-rules-title" className="rounded-2xl border bg-card p-5 shadow-card sm:p-6"><div className="flex items-center gap-2"><ShieldCheck className="size-6 text-primary" /><h2 id="watchlist-rules-title" className="text-xl font-bold">Sandbox rules</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{HOME_SANDBOX_RULES.filter((rule) => rule.title !== "Balanced Mastery scoring").map((rule) => <div key={rule.title} className="rounded-xl bg-tone-emerald-soft p-3"><h3 className="text-sm font-bold">{rule.title}</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{rule.body}</p></div>)}</div></section>
    <WatchlistOrderDialog item={orderItem} quote={orderItem ? getQuote(orderItem) : null} prices={Object.fromEntries(WATCHLIST_ITEMS.map((item) => [item.code, getQuote(item).price]))} open={Boolean(orderItem)} onOpenChange={(open) => { if (!open) setOrderItem(null); }} />
  </div>;
}

function WatchlistCard({ item, quote, source, saved, held, pending, ready, onSelect, onToggle, onPortfolio }: {
  item: WatchlistItem; quote: WatchlistFeedItem; source: FeedSource; saved: boolean; held: boolean; pending: boolean; ready: boolean;
  onSelect: () => void; onToggle: () => void; onPortfolio: () => void;
}) {
  const financials = source === "sample" ? null : quote.financials;
  const low = source === "sample" ? item.low52 : financials?.fiftyTwoWeekLow;
  const high = source === "sample" ? item.high52 : financials?.fiftyTwoWeekHigh;
  const position = typeof low === "number" && typeof high === "number" ? rangePosition(quote.price, low, high) : null;
  const amount = (n: number | null | undefined) => n == null ? "Not supplied" : money(n);
  const percent = (n: number | null | undefined) => n == null ? "Not supplied" : `${n.toFixed(2)}%`;
  return <article aria-labelledby={`instrument-${item.code}`} onFocusCapture={onSelect} onClick={onSelect} className="min-w-0 rounded-2xl border bg-card p-4 shadow-card transition-colors focus-within:border-primary hover:border-primary/50 motion-reduce:transition-none">
    <div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h3 id={`instrument-${item.code}`} className="text-xl font-bold">{item.code}</h3><Badge variant={item.core ? "default" : "outline"}>{item.etf ? item.core ? "Broad core ETF" : "Focused satellite" : "Company"}</Badge><DataBadge source={source} /></div><p className="mt-1 text-sm font-semibold">{item.name}</p></div><div className="shrink-0 text-right"><p className="font-mono text-lg font-bold tabular-nums">{money(quote.price)}</p><p className={`font-mono text-sm font-bold tabular-nums ${quote.change >= 0 ? "text-primary" : "text-destructive"}`}>{quote.change >= 0 ? "+" : ""}{quote.change.toFixed(2)}%</p></div></div>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
    <div className="mt-4"><WatchlistChart code={item.code} item={quote} /></div>
    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
      <Metric label="Trade volume" value={quote.volumeShares.toLocaleString("en-AU")} />
      <Metric label="Relative volume" value={`${quote.relativeVolume.toFixed(2)}×`} />
      {source === "sample" || (item.etf ? financials?.totalAssets != null : financials?.marketCap != null) ? item.etf ? <Metric label={`Fund assets${source === "sample" ? " · sample" : ""}`} value={source === "sample" ? item.fum ?? "Not supplied" : amount(financials?.totalAssets)} /> : <Metric label={`Market cap${source === "sample" ? " · sample" : ""}`} value={source === "sample" ? `$${item.marketCapBn?.toFixed(1)}B` : amount(financials?.marketCap)} /> : null}
      {source === "sample" || (item.etf ? financials?.expenseRatio != null : financials?.dividendYield != null) ? item.etf ? <Metric label={`MER / fee${source === "sample" ? " · sample" : ""}`} value={source === "sample" ? item.fee ?? "Not supplied" : percent(financials?.expenseRatio)} /> : <Metric label={`Dividend yield${source === "sample" ? " · sample" : ""}`} value={source === "sample" ? percent(item.dividendYield) : percent(financials?.dividendYield)} /> : null}
      {!item.etf && (source === "sample" || financials?.trailingPE != null) ? <Metric label={`P/E${source === "sample" ? " · sample" : ""}`} value={source === "sample" ? item.pe?.toFixed(1) ?? "—" : financials?.trailingPE?.toFixed(1)} /> : null}
    </dl>
    {financials ? <p className="mt-2 text-[11px] text-muted-foreground">Financial snapshot · {financials.source} · {financials.asOf}</p> : null}
    {item.etf ? <div className="mt-4 rounded-xl bg-tone-sky-soft p-3 text-xs leading-relaxed">{source === "sample" ? <><strong>Sample holdings / exposure:</strong> {item.topHoldings}.<br /></> : null}<strong>Learning focus:</strong> {item.goodFor}</div> : null}
    {position === null ? null : <div className="mt-4"><div className="flex justify-between text-xs text-muted-foreground"><span>52-week low{source === "sample" ? " · sample" : ""} {amount(low)}</span><span>High {amount(high)}</span></div><div className="relative mt-2 h-2 rounded-full bg-muted" role="img" aria-label={`${item.code} price is ${position.toFixed(0)} percent of the way from its 52-week low to high`}><span className="absolute left-0 top-0 h-2 rounded-full bg-primary" style={{ width: `${position}%` }} /><span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary-deep" style={{ left: `${position}%` }} /></div></div>}
    <div className="mt-4 border-l-2 border-primary pl-3 text-xs leading-relaxed"><strong>Why it matters / what to watch:</strong> {item.etf ? item.goodFor : `Watch whether new company evidence confirms or challenges your explanation. Compare ${item.code} with its ${item.sector} peers and check concentration before any practice order.`}</div>
    <div className="mt-4"><CompanyEvidence code={item.code} quote={quote} source={source} /></div>
    <div className="mt-3 rounded-xl bg-tone-emerald-soft p-3 text-xs leading-relaxed"><strong>Learning tip:</strong> {source === "sample" ? watchlistLearningTip(item, quote) : `${item.code} moved ${quote.change >= 0 ? "+" : ""}${quote.change.toFixed(2)}% on ${quote.relativeVolume.toFixed(2)}× its prior 20-close average volume. What evidence supports your explanation, and what risk might challenge it?`}</div>
    <div className="mt-4 grid gap-2 sm:grid-cols-2"><Button type="button" variant={saved ? "secondary" : "outline"} aria-pressed={saved} disabled={!ready} onClick={onToggle} className="min-h-11">{saved ? <Check /> : <Bookmark />}{saved ? "On Watchlist" : "Add to Watchlist"}</Button><Button type="button" variant={held || pending ? "secondary" : "default"} aria-pressed={held || pending} disabled={!ready} onClick={onPortfolio} className="min-h-11">{held ? <Check /> : null}{held ? "In Portfolio" : pending ? "Order pending" : "Add to Portfolio"}</Button></div>
    <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Add to Portfolio opens the thesis ticket. Orders fill at the next simulated close; pending orders are not holdings yet.</p>
  </article>;
}

function Metric({ label, value }: { label: string; value: ReactNode }) {
  return <div className="min-w-0"><dt className="text-[11px] text-muted-foreground">{label}</dt><dd className="mt-1 break-words font-mono font-bold tabular-nums">{value}</dd></div>;
}
