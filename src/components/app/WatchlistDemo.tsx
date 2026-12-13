import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronDown, Plus, Search, X } from "lucide-react";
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
  WATCHLIST_ITEMS,
  matchesWatchlist,
  type WatchlistFilters,
  type WatchlistItem,
} from "@/lib/watchlist-data";
import { money } from "@/lib/demo-market";
import { sourceLabel, type FeedSource } from "@/lib/portfolio";
import { HOME_SANDBOX_RULES } from "@/lib/sandbox-rules";
import { feedRadarPoints } from "@/lib/feed-radar";
import { dollarChange } from "@/lib/watchlist-table";
import { WATCHLIST_ICONS } from "@/lib/watchlist-icons";
import { WatchlistOrderDialog } from "./WatchlistOrderDialog";
import { PersonalTickerNews } from "./PersonalTickerNews";
import { RadarInformation } from "./RadarInformation";

const FILTER_OPTIONS: { key: keyof WatchlistFilters; label: string }[] = [
  { key: "movers", label: "Biggest movers" },
  { key: "volume", label: "Highest volume" },
  { key: "dividends", label: "Dividend payers" },
  { key: "etfsOnly", label: "ETFs only" },
];

const signed = (n: number, digits = 2) => `${n > 0 ? "+" : ""}${n.toFixed(digits)}`;

function DataBadge({ source }: { source: FeedSource }) {
  return <Badge variant="outline" className={source === "live" ? "border-home-up bg-home-up text-home-navy" : "bg-card"}>{source === "live" ? "LIVE via feed" : sourceLabel(source)}</Badge>;
}

function SectionHeader({ icon, id, title, children, aside }: { icon: string; id: string; title: string; children?: ReactNode; aside?: ReactNode }) {
  return <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 sm:flex">
    <img src={WATCHLIST_ICONS[icon]} alt="" width={80} height={80} loading={icon === "watchlist" ? "eager" : "lazy"} className="size-16 shrink-0 rounded-2xl bg-card object-contain p-1 shadow-card sm:size-20" />
    <div className="min-w-0 flex-1"><h2 id={id} className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>{children ? <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{children}</div> : null}</div>
    {aside ? <div className="col-span-2 sm:col-span-1 sm:shrink-0">{aside}</div> : null}
  </div>;
}

export function WatchlistDemo() {
  const { state, setState, ready, guest } = useDemo();
  const navigate = useNavigate();
  const sample = useMemo(() => sampleWatchlistFeed(state.day), [state.day]);
  const feed = useMarketFeed("watchlist", sample, isWatchlistFeed);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<WatchlistFilters>(EMPTY_WATCHLIST_FILTERS);
  const [category, setCategory] = useState("Materials");
  const [cardCode, setCardCode] = useState<string | null>(null);
  const [cardSection, setCardSection] = useState<"review" | "profile">("review");
  const [orderItem, setOrderItem] = useState<WatchlistItem | null>(null);
  const getQuote = (item: WatchlistItem): WatchlistFeedItem => {
    const quote = feed.data.items[item.code] ?? sample.items[item.code];
    if (!quote) throw new Error(`Missing classroom quote for ${item.code}`);
    return quote;
  };
  const getSource = (item: WatchlistItem): FeedSource => feed.data.items[item.code] ? feed.source : "sample";
  const quotes = useMemo(() => Object.fromEntries(WATCHLIST_ITEMS.map((item) => [item.code, feed.data.items[item.code] ?? sample.items[item.code]!])), [feed.data, sample]);
  const points = useMemo(() => feedRadarPoints({ ...sample, closeDate: feed.data.closeDate, index: feed.data.index, items: quotes }, state.day, WATCHLIST_ITEMS.map((item) => item.code)), [feed.data, quotes, state.day]);
  const saved = WATCHLIST_ITEMS.filter((item) => state.watchlist.includes(item.code));
  const active = Boolean(search.trim()) || Object.values(filters).some(Boolean);
  const results = WATCHLIST_ITEMS.filter((item) => matchesWatchlist(item, getQuote(item), search, filters, state.watchlist));
  const allCategories = [...COMPANY_SECTORS, ...ETF_CATEGORIES];
  const categoryItems = WATCHLIST_ITEMS.filter((item) => item.sector === category);
  const companyWatchlist = state.watchlist.filter((code) => WATCHLIST_COMPANIES.some((item) => item.code === code)).length;
  const rising = saved.filter((item) => getQuote(item).change > 0).length;
  const falling = saved.filter((item) => getQuote(item).change < 0).length;
  const cardItem = WATCHLIST_ITEMS.find((item) => item.code === cardCode);
  const cardPoint = points.find((point) => point.code === cardCode);

  function toggleWatchlist(item: WatchlistItem) {
    const isSaved = state.watchlist.includes(item.code);
    setState((old) => ({ ...old, watchlist: isSaved ? old.watchlist.filter((code) => code !== item.code) : [...new Set([...old.watchlist, item.code])] }));
    toast.success(isSaved ? `${item.code} removed from your Watchlist` : `${item.code} added to your Watchlist`);
  }
  function openCard(code: string, section: "review" | "profile" = "review") {
    setCardSection(section);
    setCardCode(code);
  }
  function clearAll() {
    setSearch("");
    setFilters(EMPTY_WATCHLIST_FILTERS);
  }

  const companyTile = (item: WatchlistItem) => {
    const quote = getQuote(item);
    const isSaved = state.watchlist.includes(item.code);
    return <article key={item.code} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-3 shadow-card transition-colors hover:border-primary/50 motion-reduce:transition-none">
      <button type="button" onClick={() => openCard(item.code)} className="min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" aria-label={`Open ${item.code} ticker card`}>
        <span className="flex items-center gap-2"><span className="font-mono text-base font-extrabold">{item.code}</span>{item.etf ? <Badge variant={item.core ? "default" : "outline"} className="text-[10px]">{item.core ? "Core" : "Satellite"}</Badge> : null}</span>
        <span className="block truncate text-xs text-muted-foreground">{item.name}</span>
        <span className="mt-1 flex items-baseline gap-2 font-mono text-sm tabular-nums"><span className="font-bold">{money(quote.price)}</span><span className={quote.change >= 0 ? "font-bold text-primary" : "font-bold text-destructive"}>{signed(quote.change)}%</span></span>
      </button>
      <Button type="button" size="sm" variant={isSaved ? "secondary" : "outline"} aria-pressed={isSaved} disabled={!ready} onClick={() => toggleWatchlist(item)} className="min-h-10 shrink-0">{isSaved ? <Check /> : <Plus />}{isSaved ? "Watching" : "Watch"}</Button>
    </article>;
  };

  const tile = ([title]: readonly [string, string]) => {
    const items = WATCHLIST_ITEMS.filter((item) => item.sector === title);
    const move = items.reduce((sum, item) => sum + getQuote(item).change, 0) / Math.max(1, items.length);
    const watching = items.filter((item) => state.watchlist.includes(item.code)).length;
    const selected = !active && category === title;
    return <button key={title} type="button" aria-pressed={selected} onClick={() => { clearAll(); setCategory(title); }} className={`group flex min-w-0 flex-col items-center gap-2 rounded-2xl border-2 bg-card p-3 text-center shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${selected ? "border-primary ring-3 ring-primary/20" : "border-transparent"}`}>
      <img src={WATCHLIST_ICONS[title]} alt="" width={72} height={72} loading="lazy" className="size-16 object-contain transition-transform group-hover:scale-105 motion-reduce:transition-none sm:size-[72px]" />
      <span className="line-clamp-2 text-xs font-bold leading-tight sm:text-sm">{title}</span>
      <span className="flex items-center gap-2 text-[11px]"><span className={`font-mono font-bold tabular-nums ${move >= 0 ? "text-primary" : "text-destructive"}`}>{signed(move)}%</span>{watching ? <span className="rounded-full bg-tone-emerald-soft px-1.5 font-bold text-primary">{watching} watching</span> : null}</span>
    </button>;
  };

  return <div className="space-y-10 pb-20">
    {/* 1 · My Watchlist */}
    <section aria-labelledby="my-watchlist-title" className="space-y-4">
      <SectionHeader icon="watchlist" id="my-watchlist-title" title="My Watchlist" aside={<div className="flex flex-wrap items-center gap-2"><DataBadge source={feed.source} /><span className="text-xs text-muted-foreground">Close {feed.data.closeDate}</span></div>}>
        Companies and ETFs you are observing · {saved.length} saved · <span className="font-semibold text-primary">{rising} rising</span> · <span className="font-semibold text-destructive">{falling} falling</span>
      </SectionHeader>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
        {saved.length === 0 ? <div className="p-8 text-center"><p className="font-bold">Your Watchlist is empty</p><p className="mt-1 text-sm text-muted-foreground">Pick a sector below and press Watch to start observing companies.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">Your watchlist at the last close. Select a ticker to open its card.</caption>
          <thead><tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground"><th scope="col" className="px-4 py-3">Ticker</th><th scope="col" className="px-4 py-3 text-right">Price</th><th scope="col" className="px-4 py-3 text-right">Change</th><th scope="col" className="px-4 py-3 text-right">Change %</th><th scope="col" className="px-4 py-3 text-right">Volume</th><th scope="col" className="w-12 px-2 py-3"><span className="sr-only">Remove</span></th></tr></thead>
          <tbody>{saved.map((item) => {
            const quote = getQuote(item);
            const up = quote.change >= 0;
            const tone = up ? "text-primary" : "text-destructive";
            return <tr key={item.code} className="cursor-pointer border-b transition-colors last:border-0 hover:bg-tone-emerald-soft/60 motion-reduce:transition-none" onClick={() => openCard(item.code)}>
              <th scope="row" className="px-4 py-3 text-left font-normal"><button type="button" onClick={(event) => { event.stopPropagation(); openCard(item.code); }} className="min-w-0 text-left focus-visible:outline-2 focus-visible:outline-ring" aria-label={`Open ${item.code} ticker card`}><span className="block font-mono text-base font-extrabold">{item.code}</span><span className="block max-w-[220px] truncate text-xs text-muted-foreground">{item.name}{getSource(item) === "sample" && feed.source !== "sample" ? " · SAMPLE" : ""}</span></button></th>
              <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">{money(quote.price)}</td>
              <td className={`px-4 py-3 text-right font-mono font-bold tabular-nums ${tone}`}>{signed(dollarChange(quote.price, quote.change), 3)}</td>
              <td className="px-4 py-3 text-right"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-xs font-bold tabular-nums ${up ? "bg-tone-emerald-soft text-primary" : "bg-destructive/10 text-destructive"}`}>{up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}{signed(quote.change)}%</span></td>
              <td className="px-4 py-3 text-right font-mono tabular-nums">{quote.volumeShares.toLocaleString("en-AU")}</td>
              <td className="px-2 py-3"><button type="button" aria-label={`Remove ${item.code} from Watchlist`} disabled={!ready} onClick={(event) => { event.stopPropagation(); toggleWatchlist(item); }} className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"><X className="size-4" /></button></td>
            </tr>;
          })}</tbody>
        </table></div>}
      </div>
    </section>

    {/* 2 · Discover */}
    <section aria-labelledby="discover-title" className="space-y-5">
      <SectionHeader icon="discover" id="discover-title" title="Find new watchlist companies">Explore 8 sectors and 8 ETF categories · pick a tile, open a ticker card, and press Watch to add it.</SectionHeader>
      <div className="relative"><Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-muted-foreground" /><Input type="search" aria-label="Search by company, ETF, ticker, sector or keyword" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try gold, bank, supermarket, rare earths or VAS…" className="h-12 rounded-xl border-2 bg-card pl-12 pr-12 text-base" />{search ? <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center"><X className="size-5" /></button> : null}</div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Discovery filters">
        {FILTER_OPTIONS.map((option) => <Button key={option.key} type="button" size="sm" variant={filters[option.key] ? "default" : "outline"} aria-pressed={filters[option.key]} onClick={() => setFilters((old) => ({ ...old, [option.key]: !old[option.key] }))} className="min-h-10 rounded-full">{option.label}</Button>)}
        {active ? <><span role="status" className="ml-auto text-sm font-semibold">{results.length} results</span><Button type="button" size="sm" variant="ghost" onClick={clearAll} className="min-h-10"><X />Clear</Button></> : null}
      </div>
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Company sectors</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{COMPANY_SECTORS.map(tile)}</div></div>
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">ETF categories</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{ETF_CATEGORIES.map(tile)}</div></div>
      <div className="rounded-2xl border bg-tone-emerald-soft/40 p-4">
        {active ? <><h3 className="font-bold">Search results</h3>{results.length ? <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{results.map(companyTile)}</div> : <p className="mt-2 text-sm text-muted-foreground">No matches. Try another keyword or clear the filters.</p>}</> : <>
          <div className="flex items-center gap-3"><img src={WATCHLIST_ICONS[category]} alt="" width={40} height={40} className="size-10 object-contain" /><div className="min-w-0"><h3 className="font-bold">{category}</h3><p className="text-xs text-muted-foreground">{allCategories.find(([title]) => title === category)?.[1]}</p></div></div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{categoryItems.map(companyTile)}</div>
        </>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><p><strong className="text-primary">Company comparison practice · {Math.min(3, companyWatchlist)}/3 companies</strong> <span className="text-muted-foreground">— watch three companies from different sectors.</span></p><Button asChild variant="outline" size="sm"><DemoLink to="/equityed">Return to lesson<ArrowRight /></DemoLink></Button></div>
    </section>

    {/* 3 · Newsroom */}
    <section aria-labelledby="newsroom-title" className="space-y-4">
      <SectionHeader icon="newsroom" id="newsroom-title" title="Your company newsroom">Stories about the companies you hold and watch, read inside Equitylabz.</SectionHeader>
      <PersonalTickerNews feed={feed.data} source={feed.source} loading={feed.loading} />
    </section>

    {/* 4 · Sandbox rules */}
    <details className="group rounded-2xl border bg-card shadow-card">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-4 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <img src={WATCHLIST_ICONS["rules"]} alt="" width={56} height={56} loading="lazy" className="size-14 shrink-0 object-contain" />
        <span className="min-w-0 flex-1"><span id="watchlist-rules-title" className="block font-display text-xl font-extrabold">Sandbox rules</span><span className="block text-xs text-muted-foreground">Virtual money, end-of-day prices and the guardrails for practice orders</span></span>
        <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <div className="grid gap-3 border-t p-4 sm:grid-cols-2">{HOME_SANDBOX_RULES.filter((rule) => rule.title !== "Balanced Mastery scoring").map((rule) => <div key={rule.title} className="rounded-xl bg-tone-emerald-soft p-3"><h3 className="text-sm font-bold">{rule.title}</h3><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{rule.body}</p></div>)}</div>
    </details>

    <RadarInformation
      key={cardCode ?? "none"}
      point={cardPoint}
      open={Boolean(cardPoint)}
      onOpenChange={(open) => { if (!open) setCardCode(null); }}
      onRotation={() => { setCardCode(null); if (guest) navigate({ to: "/demo", search: { panel: "radar" } }); else navigate({ to: "/radar" }); }}
      initialSection={cardSection}
      held={(state.holdings[cardCode ?? ""] ?? 0) > 0}
      saved={state.watchlist.includes(cardCode ?? "")}
      tradable={Boolean(cardItem)}
      ready={ready}
      currentSession
      source={cardItem ? getSource(cardItem) : "sample"}
      closeDate={feed.data.closeDate}
      quote={cardCode ? quotes[cardCode] : undefined}
      cash={state.cash}
      sinceBuy={undefined}
      onWatchlist={() => { if (cardItem) toggleWatchlist(cardItem); }}
      onTrade={() => { if (cardItem) { setCardCode(null); setOrderItem(cardItem); } }}
      comparisonPoints={points}
      quoteFor={(code: string) => quotes[code]}
    />
    <WatchlistOrderDialog item={orderItem} quote={orderItem ? getQuote(orderItem) : null} prices={Object.fromEntries(WATCHLIST_ITEMS.map((item) => [item.code, getQuote(item).price]))} open={Boolean(orderItem)} onOpenChange={(open) => { if (!open) setOrderItem(null); }} />
  </div>;
}
