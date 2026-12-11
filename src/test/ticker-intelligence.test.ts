import { describe, expect, it } from 'vitest';
import { announcementCategory, completeEducationalSummary, cleanIntelligenceText, fallbackIntelligence, intelligenceFingerprint, learningBrief, validatedIntelligence } from '@/lib/ticker-intelligence';
import { sampleWatchlistFeed } from '@/lib/watchlist-feed';
const quote = sampleWatchlistFeed(0).items['BHP']!;
describe('school-safe ticker intelligence',()=>{
  it('keeps reported evidence unchanged and adds distinct educational investigation sections',()=>{
    const card = {...fallbackIntelligence('BHP',quote).news, summary:'Revenue rose 5% in the supplied quarter.'};
    const brief = learningBrief(card,true);
    expect(brief.happened).toBe(card.summary);
    expect(brief.matters).toContain('not the same as profit');
    expect(brief.radar).toContain('windows overlap');
    expect(brief.reflection).toContain('unchanged is a valid response');
    expect(brief.connection).toContain('do not prove a common cause');
  });
  it('explains relevant concepts without turning a proposed takeover into a completed event',()=>{
    const card = {...fallbackIntelligence('BHP',quote).news,summary:'A takeover was proposed.'};
    expect(learningBrief(card,true).matters).toContain('not a completed transaction');
    expect(learningBrief({...card,summary:'Dividend update'},true).matters).toContain('not an extra guaranteed return');
    expect(learningBrief({...card,summary:'Interest rates changed'},true).matters).toContain('does not establish a particular effect');
    expect(learningBrief({...card,summary:'A valuation opinion and copper spending update'},true).matters).toContain('estimate based on assumptions');
  });
  it('preserves unavailable and fictional coverage in expanded briefs',()=>{
    expect(learningBrief(fallbackIntelligence('BHP').news,true).limits).toContain('not a report of an event');
    expect(learningBrief(fallbackIntelligence('BHP',quote,true).news,true).limits).toContain('fictional classroom');
    expect(learningBrief(fallbackIntelligence('BHP',quote).announcement,false).limits).toContain('Coverage is unavailable');
  });
  it('does not invent news or ASX coverage when neither is supplied',()=>{
    const data = fallbackIntelligence('BHP');
    expect(data.news.available).toBe(false); expect(data.announcement.available).toBe(false);
    expect(data.news.basis).toBe('unavailable'); expect(data.announcement.summary).toContain('No verified');
  });
  it('provides an honest three-sentence headline brief without pretending to read an article',()=>{
    const data = fallbackIntelligence('BHP',{...quote,news:{headline:'BHP releases an update',date:'11 Dec 2026',why:'',source:'Company newsroom'}});
    expect(data.news.summary).toContain('full article is not available');
    expect(data.news.summary.split('. ').length).toBe(3);
    expect(data.news.source).toBe('Company newsroom'); expect(data.announcement.available).toBe(false);
  });
  it('uses supplied announcement excerpts and dates but keeps a press release source distinct from ASX',()=>{
    const data = fallbackIntelligence('BHP',{...quote,announcements:[{headline:'Quarterly report',date:'11 Dec 2026',source:'Company newsroom',url:'https://example.org/release',snippet:'Production was steady.'}]});
    expect(data.announcement.category).toBe('Quarterly Report');expect(data.announcement.source).toBe('Company newsroom');
    expect(data.announcement.summary).toContain('Production was steady');
  });
  it('labels price sensitivity only when explicitly supplied',()=>{
    expect(announcementCategory('Merger update')).toBe('Market Update');
    expect(announcementCategory('Price sensitive merger update')).toBe('Price Sensitive');
    expect(announcementCategory('Dividend and AGM')).toBe('Dividend / AGM');
  });
  it('keeps short generated briefs at three sentences without adding financial facts',()=>{
    expect(completeEducationalSummary('A quarterly update was supplied.')).toBe('A quarterly update was supplied. This brief is limited to the supplied text. The available evidence does not establish the cause of a price move.');
  });
  it('removes links and markup from fallbacks',()=>{
    expect(cleanIntelligenceText('<b>Results</b> https://example.org/news')).toBe('Results');
  });
  it('rejects generated links and direct advice',()=>{
    const data = fallbackIntelligence('BHP');
    expect(validatedIntelligence({...data,news:{...data.news,summary:'You should buy now.'}})).toBeUndefined();
    expect(validatedIntelligence({...data,news:{...data.news,context:'https://example.org'}})).toBeUndefined();
  });
  it('reuses fingerprints for identical source text and invalidates for different tickers, dates or headlines',async()=>{
    const original = await intelligenceFingerprint('BHP',quote);
    expect(await intelligenceFingerprint('BHP',{...quote,price:quote.price+1})).toBe(original);
    expect(await intelligenceFingerprint('CBA',quote)).not.toBe(original);
    expect(await intelligenceFingerprint('BHP',{...quote,news:{...quote.news!,date:'12 Dec 2026'}})).not.toBe(original);
    expect(await intelligenceFingerprint('BHP',{...quote,news:{...quote.news!,headline:'Changed update'}})).not.toBe(original);
  });
});
