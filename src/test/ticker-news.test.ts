import { describe,expect,it } from 'vitest';
import { headlineNamesCompany,personalNewsCodes,tickerNewsEvidence } from '@/lib/ticker-news';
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