import { ExternalLink, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { safeMarketUrl } from "@/lib/market-evidence";
import type { WatchlistFeedItem } from "@/lib/watchlist-feed";
import type { FeedSource } from "@/lib/portfolio";

export function CompanyEvidence({ code, quote, source }: { code: string; quote?: WatchlistFeedItem | undefined; source: FeedSource }) {
  const news = quote?.news;
  const url = safeMarketUrl(news?.url);
  const announcements = quote?.announcements ?? [];
  return <section className="space-y-3 border-t pt-4" aria-label={`${code} news and announcements`}>
    <h3 className="flex items-center gap-2 text-sm font-bold"><Newspaper className="size-4 text-tone-violet" />News & company announcements</h3>
    <div className="rounded-lg bg-tone-violet-soft p-3">
      {news ? <><p className="text-[10px] font-bold uppercase text-tone-violet">{source === "sample" ? "Sample news scenario" : "Dated news"} · {news.date}</p><p className="mt-1 text-sm font-semibold">{news.headline}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{news.why}</p>{url ? <Button asChild variant="link" size="sm" className="mt-1 h-auto px-0"><a href={url} target="_blank" rel="noopener noreferrer">{news.source || "Read original story"}<ExternalLink /></a></Button> : null}</> : <><p className="text-[10px] font-bold uppercase text-tone-violet">News unavailable</p><p className="mt-1 text-xs text-muted-foreground">No attributable headline was supplied for {code}. Price and volume alone do not explain why it moved.</p></>}
    </div>
    <div><h4 className="text-xs font-bold">Company announcements</h4>{announcements.length ? <ul className="mt-2 space-y-2">{announcements.map(a => <li key={a.url}><p className="text-[11px] text-muted-foreground">{a.date} · {a.source}</p><Button asChild variant="link" className="h-auto justify-start whitespace-normal px-0 text-left"><a href={a.url} target="_blank" rel="noopener noreferrer">{a.headline}<ExternalLink className="shrink-0" /></a></Button></li>)}</ul> : <p className="mt-1 text-xs text-muted-foreground">No verified company announcement was supplied.</p>}</div>
    <Button asChild variant="outline" size="sm"><a href={`https://www.asx.com.au/markets/company/${encodeURIComponent(code.toLowerCase())}`} target="_blank" rel="noopener noreferrer">Check {code} on ASX<ExternalLink /></a></Button>
    <p className="text-[11px] text-muted-foreground">Check the company, publication date and original source. A headline does not establish the cause of a price move.</p>
  </section>;
}