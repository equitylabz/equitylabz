import { z } from 'zod';
import type { WatchlistFeedItem } from './watchlist-feed';

export const intelligenceCardSchema = z.object({
  summary: z.string().min(1).max(1600), context: z.string().min(1).max(500),
  source: z.string().max(120), date: z.string().max(100),
  category: z.enum(['Price Sensitive', 'Quarterly Report', 'Dividend / AGM', 'Market Update']),
  available: z.boolean(), basis: z.enum(['excerpt', 'ai', 'unavailable', 'sample']),
});
export const tickerIntelligenceSchema = z.object({ news: intelligenceCardSchema, announcement: intelligenceCardSchema });
export type IntelligenceCard = z.infer<typeof intelligenceCardSchema>;
export type TickerIntelligence = z.infer<typeof tickerIntelligenceSchema>;
export function cleanIntelligenceText(text: string | undefined): string {
  return (text ?? '').replace(/<[^>]*>/g, '').replace(/(?:https?:\/\/|www\.)\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, 1600);
}
export function announcementCategory(headline: string): IntelligenceCard['category'] {
  if (/price[- ]sensitive/i.test(headline)) return 'Price Sensitive';
  if (/quarter|appendix 4c|cash flow/i.test(headline)) return 'Quarterly Report';
  if (/dividend|agm|annual general meeting/i.test(headline)) return 'Dividend / AGM';
  return 'Market Update';
}
/** Only supplied text is input; URLs are provenance, never article content. */
export function intelligenceInput(code: string, item: WatchlistFeedItem) {
  const announcement = [...(item.announcements ?? [])].sort((a,b) => b.date.localeCompare(a.date))[0];
  return { code, news: item.news ? { headline: cleanIntelligenceText(item.news.headline), excerpt: cleanIntelligenceText(item.news.why), source: cleanIntelligenceText(item.news.source), date: item.news.date } : null,
    announcement: announcement ? { headline: cleanIntelligenceText(announcement.headline), excerpt: cleanIntelligenceText(announcement.snippet), source: cleanIntelligenceText(announcement.source), date: announcement.date } : null };
}
export async function intelligenceFingerprint(code: string, item: WatchlistFeedItem) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(intelligenceInput(code,item))));
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,'0')).join('');
}
export function fallbackIntelligence(code: string, item?: WatchlistFeedItem, sample = false): TickerIntelligence {
  const input = item ? intelligenceInput(code, item) : { news: null, announcement: null };
  const news = input.news;
  const announcement = input.announcement;
  return {
    news: { summary: news?.headline ? `${news.headline.replace(/[.!?]+$/, '')}. ${news.excerpt || 'Only a headline was supplied; the full article is not available in this feed.'} This brief does not establish why the price moved.` : `No attributable news was supplied for ${code}. This is a coverage gap, not evidence that nothing happened. Review the available closing-price and volume observations without assuming a cause.`,
      context: 'Compare the dated story with 1D, 1W and 1M price and volume, then check sector evidence. A connection in timing is not proof of cause.', source: sample ? 'Classroom scenario · fictional' : news?.source || 'Source not supplied', date: news?.date || 'Date not supplied', category: 'Market Update', available: Boolean(news?.headline), basis: sample ? 'sample' : news?.headline ? 'excerpt' : 'unavailable' },
    announcement: { summary: announcement?.headline ? `${announcement.headline.replace(/[.!?]+$/, '')}. ${announcement.excerpt || 'Only the release headline was supplied, not the full disclosure.'} The available text is not enough to infer its complete financial impact.` : `No verified company announcement was supplied for ${code}. The feed may not cover every ASX release. No announcement or financial impact is invented here.`,
      context: 'Company disclosures and journalism are different sources. Consider what is confirmed, what is missing and whether your thesis needs further evidence.', source: announcement?.source || 'No verified release supplied', date: announcement?.date || 'Date not supplied', category: announcementCategory(announcement?.headline || ''), available: Boolean(announcement?.headline), basis: announcement?.headline ? 'excerpt' : 'unavailable' },
  };
}
/** Cached content must match the current supplied story; stale summaries never cross tickers/dates. */
export function completeEducationalSummary(summary: string): string {
  const count = summary.match(/[.!?](?:["’”])?(?:\s+|$)/g)?.length ?? 0;
  if (count >= 3) return summary;
  const additions = ['This brief is limited to the supplied text.', 'The available evidence does not establish the cause of a price move.'];
  return `${summary.replace(/[.!?]+$/, '')}. ${additions.slice(0, 3 - Math.max(1, count)).join(' ')}`;
}
export function validatedIntelligence(value: unknown): TickerIntelligence | undefined {
  const parsed = tickerIntelligenceSchema.safeParse(value);
  if (!parsed.success) return undefined;
  for (const card of [parsed.data.news, parsed.data.announcement]) {
    if (/https?:\/\/|www\.|<[^>]+>|\b(?:you should buy|you should sell|buy now|sell now|guaranteed return)\b/i.test(`${card.summary} ${card.context}`)) return undefined;
  }
  parsed.data.news.summary = completeEducationalSummary(parsed.data.news.summary);
  parsed.data.announcement.summary = completeEducationalSummary(parsed.data.announcement.summary);
  return parsed.data;
}
