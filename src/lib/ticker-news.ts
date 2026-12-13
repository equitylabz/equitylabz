import { articleFallback, fallbackIntelligence, suppliedArticles, validatedIntelligence, type IntelligenceCard } from './ticker-intelligence';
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
/** One story identity for cached and legacy cards; never borrow a same-date summary. */
export function companyNewsCards(code: string, quote: WatchlistFeedItem | undefined, sample = false): IntelligenceCard[] {
  const data = (!sample && validatedIntelligence(quote?.intelligence)) || fallbackIntelligence(code, quote, sample);
  const articles = quote ? suppliedArticles(quote).filter(a => a.kind === 'news') : [];
  const cards = articles.length ? articles.map(article => {
    const matches = data.articles?.filter(a => a.kind === 'news' && a.card.headline === article.headline && a.card.date === article.date) ?? [];
    if (matches.length === 1) return matches[0]!.card;
    if (data.news.headline === article.headline && data.news.date === article.date) return data.news;
    return articleFallback(code, article);
  }) : [data.news];
  return cards.sort((a, b) => Number(headlineNamesCompany(code, b.headline ?? '')) - Number(headlineNamesCompany(code, a.headline ?? '')) || b.date.localeCompare(a.date)).slice(0, 2);
}
/** Display a maximum of ten complete sentences; preserve abbreviations and decimal figures. */
export function newsReadingParagraphs(summary: string): string[] {
  const protectedText = summary.replace(/\b(?:Mr|Mrs|Ms|Dr|Ltd|St)\./g, word => word.replace('.', '\uE000'));
  const sentences = protectedText.split(/(?<=[.!?])\s+(?=[A-Z0-9“"'])/).filter(s => s.trim()).slice(0, 10).map(s => s.replaceAll('\uE000', '.').trim());
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += 3) paragraphs.push(sentences.slice(i, i + 3).join(' '));
  return paragraphs;
}
