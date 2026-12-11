import type { WatchlistFeedItem } from './watchlist-feed';
import { WATCHLIST_ITEMS } from './watchlist-data';
import { rotationFromBars } from './conviction-lens';
import { mergeDailyBars } from './radar-history';

export function personalNewsCodes(holdings: Record<string,number>, watchlist: string[]): string[] {
  return [...new Set([...Object.entries(holdings).filter(([,shares]) => shares > 0).map(([code]) => code),...watchlist])];
}
/** Title-level relevance only: it never proves an article's cause or financial impact. */
export function headlineNamesCompany(code:string,headline:string): boolean {
  const name=WATCHLIST_ITEMS.find(i=>i.code === code)?.name.replace(/\s+(Group|Limited|Ltd|Resources)$/i,'') ?? '';
  const escaped=(value:string)=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return (Boolean(name) && new RegExp(`\\b${escaped(name)}\\b`,'i').test(headline)) || new RegExp(`\\bASX\\s*:\\s*${escaped(code)}\\b`,'i').test(headline);
}
/** Close observations are separate evidence, not an explanation of a news event. */
export function tickerNewsEvidence(code:string, quote:WatchlistFeedItem | undefined, quotes:Record<string,WatchlistFeedItem> = {}) {
  const instrument = WATCHLIST_ITEMS.find(i => i.code === code);
  const close = quote?.closeDate ? new Date(quote.closeDate) : null;
  const date = close && Number.isFinite(close.getTime()) ? close.toISOString().slice(0,10) : '';
  const bars = mergeDailyBars([],quote?.daily ?? [],date);
  const matching = bars.at(-1)?.date === date ? bars : [];
  const windows = (['1D','1W','1M'] as const).map(window => {
    const observation = rotationFromBars(matching,window).at(-1);
    return {window,...(observation ? {observation} : {})};
  });
  const peers = WATCHLIST_ITEMS.filter(i => i.code !== code && i.sector === instrument?.sector);
  const covered = peers.flatMap(i => {
    const peer = quotes[i.code];
    return peer && quote?.closeDate && peer.closeDate === quote.closeDate ? [{code:i.code,change:peer.change}] : [];
  });
  return {name:instrument?.name ?? quote?.name ?? code,sector:instrument?.sector ?? 'Sector not supplied',windows,
    peers:covered.length,total:peers.length,rising:covered.filter(p => p.change > 0).length};
}