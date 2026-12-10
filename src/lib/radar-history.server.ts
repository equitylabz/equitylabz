import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';
import { mergeDailyBars } from './radar-history';
import type { WatchlistFeed } from './watchlist-feed';
import { closeDateKey } from './portfolio-closes';

/** Authenticated reads only; bounded pages of the fixed market catalog. */
export async function attachRetainedRadarHistory(feed: WatchlistFeed, client: SupabaseClient<Database>) {
  const close = closeDateKey(feed.closeDate);
  if (!close) return feed;
  const codes = Object.keys(feed.items);
  for (let i=0;i<codes.length;i+=40) {
    const { data, error } = await client.from('radar_market_history').select('ticker,bars').in('ticker', codes.slice(i,i+40));
    if (error) { console.error('Radar history read unavailable:', error.message); return feed; }
    for (const row of data ?? []) {
      const quote = feed.items[row.ticker];
      if (!quote) continue;
      quote.daily = mergeDailyBars(row.bars, quote.daily ?? [], close);
      quote.closeDate = feed.closeDate;
    }
  }
  return feed;
}
/** Called only after verifying the nightly caller and today's protected feed. */
export async function retainRadarHistory(feed: WatchlistFeed, client: SupabaseClient<Database>) {
  const close = closeDateKey(feed.closeDate);
  if (!close) throw new Error('No valid Radar closing date');
  const entries = Object.entries(feed.items);
  let saved = 0;
  for (let i=0;i<entries.length;i+=40) {
    const batch = entries.slice(i,i+40);
    const { data, error } = await client.from('radar_market_history').select('ticker,bars,close_date').in('ticker', batch.map(([code])=>code));
    if (error) throw new Error(`Radar history read failed: ${error.message}`);
    const previous = new Map((data ?? []).map(row=>[row.ticker,row]));
    const rows = batch.flatMap(([ticker,quote]) => {
      const old = previous.get(ticker);
      if (old && old.close_date > close) return [];
      if (quote.closeDate && closeDateKey(quote.closeDate) !== close) return [];
      const supplied = quote.daily ?? [];
      const incoming = supplied.some(bar => bar.date === close) ? supplied : [...supplied, {date:close,price:quote.price,volume:quote.volumeShares}];
      const bars = mergeDailyBars(old?.bars, incoming, close);
      if (!bars.length) return [];
      return [{ticker,bars:bars as unknown as NonNullable<Json>,close_date:close,updated_at:new Date().toISOString()}];
    });
    if (!rows.length) continue;
    const {error:writeError} = await client.from('radar_market_history').upsert(rows, {onConflict:'ticker'});
    if (writeError) throw new Error(`Radar history save failed: ${writeError.message}`);
    saved += rows.length;
  }
  return saved;
}
