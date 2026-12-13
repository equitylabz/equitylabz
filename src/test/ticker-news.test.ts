import { describe,expect,it } from 'vitest';
import { companyNewsCards,headlineNamesCompany,newsReadingParagraphs,personalNewsCodes,tickerNewsEvidence } from '@/lib/ticker-news';
import { fallbackIntelligence } from '@/lib/ticker-intelligence';
import { sampleWatchlistFeed } from '@/lib/watchlist-feed';
import type { WatchlistFeedItem } from '@/lib/watchlist-feed';
describe('personal ticker news evidence',()=>{
  it('distinguishes company-named headlines from broadly tagged market stories',()=>{
    expect(headlineNamesCompany('NST','Northern Star shares slide after a withdrawn bid')).toBe(true);
    expect(headlineNamesCompany('NST','Australian Stock Market Today: futures hold steady')).toBe(false);
    expect(headlineNamesCompany('FMG','Fortescue deploys its first battery-electric haul truck')).toBe(true);
    expect(headlineNamesCompany('NST','Update on ASX:NST')).toBe(true);
  });
  it('uses holdings and saved watchlist without duplicating tickers or including zero holdings',()=>{
    expect(personalNewsCodes({FMG:60,NST:40,S32:0},['NST','S32','WHC'])).toEqual(['FMG','NST','S32','WHC']);
  });
  it('never creates historical window evidence when daily observations are missing',()=>{
    expect(tickerNewsEvidence('NST',undefined).windows.every(w=> !w.observation)).toBe(true);
  });
  it('requires history to end at the supplied close and counts only same-close sector peers',()=>{
    const daily=Array.from({length:50},(_,i)=>({date:new Date(Date.UTC(2026,9,i+1)).toISOString().slice(0,10),price:100+i,volume:100}));
    const quote:WatchlistFeedItem={price:149,change:1,relativeVolume:1,volumeShares:100,history:{week:[],month:[],year:[]},closeDate:daily.at(-1)!.date,daily};
    const evidence=tickerNewsEvidence('NST',quote,{BHP:{...quote},FMG:{...quote,closeDate:'2026-10-01'}});
    expect(evidence.windows.every(w=>w.observation)).toBe(true);
    expect(evidence.peers).toBe(1);expect(evidence.rising).toBe(1);
    expect(tickerNewsEvidence('NST',{...quote,closeDate:'2026-12-01'}).windows.every(w=> !w.observation)).toBe(true);
  });
});
describe('company intelligence reading rules', () => {
  const quote = sampleWatchlistFeed(0).items['NST']!;
  const story = (headline: string, date = '2026-12-10') => ({headline, date, why: '', excerpt: 'The supplied report describes an operational update.'});
  it('shows at most two articles, prioritising company relevance before recency', () => {
    const cards = companyNewsCards('NST', {...quote, news: story('Broad market update', '2026-12-12'), newsArticles: [story('Northern Star production update'), story('Northern Star operating report', '2026-12-09'), story('Sector overview', '2026-12-11')]});
    expect(cards.map(c => c.headline)).toEqual(['Northern Star production update', 'Northern Star operating report']);
  });
  it('does not reuse a legacy summary for a different story published on the same date', () => {
    const news = story('Northern Star production update');
    const data = fallbackIntelligence('NST', {...quote, news});
    data.news = {...data.news, headline: 'Different story', summary: 'Unrelated financial details must not appear here.'};
    const cards = companyNewsCards('NST', {...quote, news, newsArticles: [news], intelligence: data});
    expect(cards[0]?.summary).not.toContain('Unrelated financial details');
    expect(cards[0]?.summary).toContain(news.excerpt);
  });
  it('matches reordered same-date cached summaries by headline as well as date', () => {
    const first = story('Northern Star first report');
    const second = story('Northern Star second report');
    const data = fallbackIntelligence('NST', {...quote, news: first});
    data.articles = [{kind:'news', card:{...data.news, headline:second.headline, summary:'Second article facts.'}}, {kind:'news', card:{...data.news, headline:first.headline, summary:'First article facts.'}}];
    const cards = companyNewsCards('NST', {...quote, news:first, newsArticles:[second, first], intelligence:data});
    expect(cards.find(c => c.headline === first.headline)?.summary).toBe('First article facts.');
    expect(cards.find(c => c.headline === second.headline)?.summary).toBe('Second article facts.');
  });
  it('limits reading to ten complete sentences without padding short evidence', () => {
    const text = Array.from({length:12}, (_,i) => `Reported detail ${i + 1} was supplied.`).join(' ');
    const result = newsReadingParagraphs(text).join(' ');
    expect(result).toContain('Reported detail 10 was supplied.');
    expect(result).not.toContain('Reported detail 11');
    expect(newsReadingParagraphs('Revenue rose 2.5%. Mr. Smith reported costs.')).toEqual(['Revenue rose 2.5%. Mr. Smith reported costs.']);
    expect(newsReadingParagraphs('Only a headline was supplied.')).toEqual(['Only a headline was supplied.']);
  });
});
