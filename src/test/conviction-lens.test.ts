import { describe, it, expect } from 'vitest';
import { evidenceVerdict, convictionGroups, tickerEvidence } from '@/lib/conviction-lens';
import { windowObservation } from '@/lib/conviction-radar';
import { mergeDailyBars, isDailyMarketBars, type DailyMarketBar } from '@/lib/radar-history';
import { sampleWatchlistFeed, isWatchlistFeed } from '@/lib/watchlist-feed';
import { radarQuote } from '@/lib/demo-radar';

const point = radarQuote('BHP',0)!;
const item = sampleWatchlistFeed(0).items['BHP']!;
const bars: DailyMarketBar[] = Array.from({length:50},(_,i) => {
  // Consecutive trading sessions, with weekends omitted.
  const date = new Date('2026-09-28T00:00:00Z');
  let sessions = 0;
  while(sessions<i) { date.setUTCDate(date.getUTCDate()+1); if(date.getUTCDay()!==0 && date.getUTCDay()!==6) sessions++; }
  return {date:date.toISOString().slice(0,10),price:100+i,volume:i<29 ? 100 : 200};
});
const quote = {...item, daily:bars, closeDate:bars.at(-1)!.date};
describe('Dated multi-window evidence',()=>{
  it('compares five-session price movement and volume with the preceding twenty sessions',()=>{
    const result=windowObservation(point,'1W',true,quote);
    expect(result?.point.change).toBeCloseTo((149/144-1)*100);
    expect(result?.point.volume).toBeCloseTo(200/180);
    expect(result?.windowVolume).toBe(true);
  });
  it('compares twenty-one-session volume to a separate earlier baseline',()=>{
    const result=windowObservation(point,'1M',true,quote);
    expect(result?.point.change).toBeCloseTo((149/128-1)*100);
    expect(result?.point.volume).toBe(2);
    expect(result?.windowVolume).toBe(true);
  });
  it('does not claim participation with fewer than twenty prior baseline sessions or zero volume',()=>{
    expect(windowObservation(point,'1M',true,{...quote,daily:bars.slice(-25)})?.windowVolume).toBe(false);
    expect(windowObservation(point,'1M',true,{...quote,daily:bars.map(b=>({...b,volume:0}))})?.windowVolume).toBe(false);
  });
  it('does not use an old close or sparse dates as a current weekly observation',()=>{
    expect(windowObservation(point,'1W',true,{...quote,closeDate:'2026-12-10'})?.windowVolume).not.toBe(true);
    const sparse=bars.map((b,i)=>({...b,date:`202${i<25?4:5}-${b.date.slice(5)}`}));
    expect(windowObservation(point,'1M',true,{...quote,daily:sparse,closeDate:sparse.at(-1)!.date})?.windowVolume).not.toBe(true);
  });
  it('shows reversed, aligned, light-activity and mixed evidence without a recommendation',()=>{
    const row=tickerEvidence(point,true,quote);
    expect(evidenceVerdict(row)).toBe('Evidence aligns');
    expect(evidenceVerdict(row.map((o,i)=>({...o,point:{...o.point!,change:i===1?-2:2}})))).toBe('Direction has reversed');
    expect(evidenceVerdict(row.map(o=>({...o,point:{...o.point!,volume:0.8}})))).toBe('Direction holds · lighter activity');
    expect(evidenceVerdict(row.map((o,i)=>({...o,point:{...o.point!,volume:i===1?0.8:2}})))).toBe('Evidence is mixed');
    expect(evidenceVerdict(row.map((o,i)=>({...o,participation:i!==1})))).toBe('Not enough history');
  });
  it('calculates breadth using covered instruments, excluding missing window-volume history',()=>{
    const second={...point,code:'OTHER'};
    const groups=convictionGroups([point,second],true,{BHP:quote});
    expect(groups[0]?.windows[1]?.covered).toBe(1);
    expect(groups[0]?.windows[1]?.breadth).toBe(100);
    expect(groups[0]?.windows[1]?.total).toBe(2);
  });
});
describe('Retained Yahoo history',()=>{
  it('merges by trading date, preserves old bars, ignores future bars and caps at 84 sessions',()=>{
    const merged=mergeDailyBars(bars,[{...bars[0]!,price:999},{date:'2099-01-01',price:100,volume:2}],quote.closeDate);
    expect(merged).toHaveLength(50);
    expect(merged[0]?.price).toBe(999);
    expect(mergeDailyBars([],Array.from({length:100},(_,i)=>({date:new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),price:10,volume:1})),'2026-12-31')).toHaveLength(84);
  });
  it('round trips legacy and enriched feeds but rejects invalid dates and volumes',()=>{
    const legacy=sampleWatchlistFeed(0);
    expect(isWatchlistFeed(legacy)).toBe(true);
    expect(isWatchlistFeed({...legacy,items:{...legacy.items,BHP:quote}})).toBe(true);
    expect(isDailyMarketBars([{date:'2026-02-30',price:2,volume:5}])).toBe(false);
    expect(isDailyMarketBars([{date:'2026-12-10',price:2,volume:-1}])).toBe(false);
  });
});
