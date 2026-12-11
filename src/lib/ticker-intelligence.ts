import { z } from 'zod';
import type { WatchlistFeedItem } from './watchlist-feed';

export const intelligenceCardSchema = z.object({
  summary: z.string().min(1).max(5000), context: z.string().min(1).max(1000),
  headline: z.string().max(500).optional(),
  depth: z.enum(['full', 'limited']).optional(),
  learning: z.object({matters:z.string().max(1000),connection:z.string().max(1000),reflection:z.string().max(1000)}).optional(),
  source: z.string().max(120), date: z.string().max(100),
  category: z.enum(['Price Sensitive', 'Quarterly Report', 'Dividend / AGM', 'Market Update']),
  available: z.boolean(), basis: z.enum(['excerpt', 'ai', 'unavailable', 'sample']),
});
export const tickerIntelligenceSchema = z.object({ news: intelligenceCardSchema, announcement: intelligenceCardSchema, articles:z.array(z.object({kind:z.enum(['news','announcement']),card:intelligenceCardSchema})).max(8).optional() });
export type IntelligenceCard = z.infer<typeof intelligenceCardSchema>;
export type TickerIntelligence = z.infer<typeof tickerIntelligenceSchema>;
/** Teaching context is not additional reporting; it also works with older cached briefs. */
export function learningBrief(card: IntelligenceCard, news: boolean) {
  const text = `${card.summary} ${card.category}`;
  let concept = 'A company update can change the questions investors ask about future income, costs or uncertainty. A headline alone cannot show the size or duration of any effect. Separate what the source actually reports from what you think might follow.';
  if (/interest rate|borrowing|inflation/i.test(text)) concept = 'Interest rates influence borrowing costs for businesses and households. Inflation describes changes in the general price level, not a single share price. These concepts can affect costs and demand differently across industries; the supplied story does not establish a particular effect on this ticker.';
  else if (/dividend|agm/i.test(text)) concept = 'A dividend is a distribution to shareholders, not an extra guaranteed return. Its amount, eligibility date and payment date matter. An AGM is a meeting where shareholders consider company matters. Check which details are actually supplied before drawing conclusions about income or governance.';
  else if (/merger|acquisition|takeover/i.test(text)) concept = 'A merger or acquisition combines businesses or transfers ownership. Students can investigate the proposed price, funding, approvals and integration risks. A proposal is not a completed transaction, and possible benefits are not confirmed outcomes. Do not assume the headline explains the share-price response.';
  else if (/quarter|revenue|profit|earnings|cash flow|production/i.test(text)) concept = 'Revenue is income from sales; profit is what remains after relevant expenses. Cash flow tracks money entering and leaving the business, so it is not the same as profit. A production update describes output, not necessarily earnings. Comparisons need matching periods and any supplied figures.';
  else if (/valuation|capital expenditure|spending|investment/i.test(text)) concept = 'A valuation is an estimate based on assumptions, not an agreed future share price. Business spending may support future capacity but also uses cash and can carry execution risk. Ask which assumptions and funding details are supplied. An opinion about value is not evidence of a guaranteed return.';
  return {
    happened: card.summary,
    matters: card.learning?.matters || concept,
    connection: card.learning?.connection || 'Ask whether this story concerns this company alone or an issue shared by its sector. Compare covered peers at the same close. Similar price moves may suggest a shared pattern, but do not prove a common cause or that the move will continue.',
    radar: 'Compare the story date with the ticker’s 1D, 1W and 1M price and relative-volume evidence in the Rotation Lens. Does the pattern persist across closes, reverse, or lack volume support? Remember these windows overlap; they are not three successive events.',
    reflection: card.learning?.reflection || 'What is confirmed, what is your interpretation, and what remains unknown? Does this change your existing thesis? State what evidence you would review next and what would make you reconsider. Keeping your portfolio unchanged is a valid response.',
    limits: !card.available ? 'Coverage is unavailable. These investigation prompts are general learning context, not a report of an event.' : card.basis === 'sample' ? 'This is a fictional classroom scenario, not current company reporting. Use it to practise separating facts, interpretations and unanswered questions.' : news ? 'This brief uses only the supplied headline and excerpt, not an independently reviewed full article. Educational context is general, not additional facts about the company. Coverage may omit important details or later updates.' : 'This brief uses only the supplied release text. A company press release is not an official ASX disclosure unless its supplied source identifies it as such. Missing terms, figures or approvals cannot be inferred.',
  };
}
export function cleanIntelligenceText(text: string | undefined, limit = 1600): string {
  return (text ?? '').replace(/<[^>]*>/g, '').replace(/(?:https?:\/\/|www\.)\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, limit);
}
/** The old workflow's generic guidance is not a publisher excerpt. */
export function suppliedNewsExcerpt(news: NonNullable<WatchlistFeedItem['news']>): string {
  const text = news.excerpt ?? news.why;
  return /^(Read the original report and compare it with company disclosures\.|Read the original report and compare)/i.test(text) ? '' : cleanIntelligenceText(text,12000);
}
export function suppliedArticles(item: WatchlistFeedItem) {
  const news = [...(item.newsArticles ?? []), ...(item.news ? [item.news] : [])]
    .filter((n,i,a) => a.findIndex(x => x.headline === n.headline && x.date === n.date) === i)
    .sort((a,b) => b.date.localeCompare(a.date)).slice(0,5);
  return [...news.map(n => ({kind:'news' as const,headline:cleanIntelligenceText(n.headline,500),excerpt:suppliedNewsExcerpt(n),source:cleanIntelligenceText(n.source),date:n.date})),
    ...(item.announcements ?? []).slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0,3).map(n => ({kind:'announcement' as const,headline:cleanIntelligenceText(n.headline,500),excerpt:cleanIntelligenceText(n.snippet,12000),source:cleanIntelligenceText(n.source),date:n.date}))];
}
export function summarySentenceCount(text: string): number {
  return text.replace(/\b(?:Mr|Mrs|Ms|Dr|Ltd|St)\./g,'').split(/(?<=[.!?])\s+(?=[A-Z0-9“"'])/).filter(s => s.trim()).length;
}
export function hasSubstantiveText(text: string): boolean {
  return text.trim().split(/\s+/).length >= 180 && summarySentenceCount(text) >= 10;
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
  return { code, news: item.news ? { headline: cleanIntelligenceText(item.news.headline,500), excerpt: suppliedNewsExcerpt(item.news), source: cleanIntelligenceText(item.news.source), date: item.news.date } : null,
    announcement: announcement ? { headline: cleanIntelligenceText(announcement.headline,500), excerpt: cleanIntelligenceText(announcement.snippet,12000), source: cleanIntelligenceText(announcement.source), date: announcement.date } : null, articles:suppliedArticles(item) };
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
    news: { headline:news?.headline || `No matched news for ${code}`,depth:'limited', summary: news?.headline ? `${news.headline.replace(/[.!?]+$/, '')}. ${cleanIntelligenceText(news.excerpt,4000) || 'Only a headline was supplied; the full article is not available in this feed.'} This brief does not establish why the price moved.` : `No attributable news was supplied for ${code}. This is a coverage gap, not evidence that nothing happened. Review the available closing-price and volume observations without assuming a cause.`,
      context: 'Compare the dated story with 1D, 1W and 1M price and volume, then check sector evidence. A connection in timing is not proof of cause.', source: sample ? 'Classroom scenario · fictional' : news?.source || 'Source not supplied', date: news?.date || 'Date not supplied', category: 'Market Update', available: Boolean(news?.headline), basis: sample ? 'sample' : news?.headline ? 'excerpt' : 'unavailable' },
    announcement: { headline:announcement?.headline || `No supplied announcement for ${code}`,depth:'limited',summary: announcement?.headline ? `${announcement.headline.replace(/[.!?]+$/, '')}. ${cleanIntelligenceText(announcement.excerpt,4000) || 'Only the release headline was supplied, not the full disclosure.'} The available text is not enough to infer its complete financial impact.` : `No verified company announcement was supplied for ${code}. The feed may not cover every ASX release. No announcement or financial impact is invented here.`,
      context: 'Company disclosures and journalism are different sources. Consider what is confirmed, what is missing and whether your thesis needs further evidence.', source: announcement?.source || 'No verified release supplied', date: announcement?.date || 'Date not supplied', category: announcementCategory(announcement?.headline || ''), available: Boolean(announcement?.headline), basis: announcement?.headline ? 'excerpt' : 'unavailable' },
  };
}
export function articleFallback(code:string, article:ReturnType<typeof suppliedArticles>[number]): IntelligenceCard {
  const baseline = fallbackIntelligence(code);
  return {...(article.kind === 'news' ? baseline.news : baseline.announcement),headline:article.headline,
    summary:`${article.headline.replace(/[.!?]+$/,'')}. ${cleanIntelligenceText(article.excerpt,4000) || 'Only the headline was supplied; substantive source text is unavailable.'}`,
    source:article.source || 'Source not supplied',date:article.date,available:true,basis:'excerpt',depth:'limited',category:announcementCategory(article.headline)};
}
export function generatedNewsCard(code:string, article:ReturnType<typeof suppliedArticles>[number], generated:{summary:string;context:string;matters:string;connection:string;reflection:string;sufficient:boolean}): IntelligenceCard {
  const fallback=articleFallback(code,article);
  if (!article.excerpt || !generated.summary) return fallback;
  const full=hasSubstantiveText(article.excerpt) && generated.sufficient && summarySentenceCount(generated.summary) >= 10;
  // A length target must never turn a thin headline/excerpt into full reporting.
  if ((!full && summarySentenceCount(generated.summary) >= 10) || (generated.sufficient && !full)) return fallback;
  return {...fallback,summary:generated.summary,context:generated.context,basis:'ai',depth:full ? 'full' : 'limited',
    learning:{matters:generated.matters,connection:generated.connection,reflection:generated.reflection}};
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
  for (const card of [parsed.data.news, parsed.data.announcement,...(parsed.data.articles ?? []).map(a => a.card)]) {
    if (/https?:\/\/|www\.|<[^>]+>|\b(?:you should buy|you should sell|buy now|sell now|guaranteed return)\b/i.test(`${card.headline ?? ''} ${card.summary} ${card.context} ${Object.values(card.learning ?? {}).join(' ')}`)) return undefined;
    if (card.depth === 'full' && summarySentenceCount(card.summary) < 10) return undefined;
  }
  parsed.data.news.summary = completeEducationalSummary(parsed.data.news.summary);
  parsed.data.announcement.summary = completeEducationalSummary(parsed.data.announcement.summary);
  return parsed.data;
}
