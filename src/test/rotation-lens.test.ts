import { describe, it, expect } from 'vitest';
import { rotationCandidates, rotationFromBars, rotationDisplaySteps, tickerRotation, sectorEvidence, rotationSignals, type RotationStep, type LensObservation } from '@/lib/conviction-lens';
import { radarQuote } from '@/lib/demo-radar';
import { sampleWatchlistFeed } from '@/lib/watchlist-feed';
import type { DailyMarketBar } from '@/lib/radar-history';

const point = radarQuote('BHP',0)!;
const base = sampleWatchlistFeed(0).items['BHP']!;
const bars: DailyMarketBar[] = Array.from({length:65},(_,i) => {
  const date = new Date('2026-08-03T00:00:00Z');
  let n=0; while(n<i) { date.setUTCDate(date.getUTCDate()+1); if(date.getUTCDay()!==0 && date.getUTCDay()!==6) n++; }
  return {date:date.toISOString().slice(0,10),price:100+i,volume:100};
});
const quote = {...base,daily:bars,closeDate:bars.at(-1)!.date};
const observations: LensObservation[] = ['1D','1W','1M'].map(window => ({window:window as LensObservation['window'],point:{...point,change:2,volume:0.8},participation:true}));
const steps = (quadrants:number[]): RotationStep[] => quadrants.map((quadrant,i) => ({date:bars[i]!.date,quadrant,change:quadrant<2?2:-2,volume:quadrant===0||quadrant===3?1.2:0.8}));
describe('Ticker rotation journey',()=>{
  for (const [window, count] of [['1D', 1], ['1W', 5], ['1M', 21]] as const) {
    it(`shows only the latest ${count} trading closes on the ${window} date axis`,()=>{
      const history = rotationFromBars(bars,window);
      const displayed = rotationDisplaySteps(history,window);
      expect(displayed).toHaveLength(count);
      expect(displayed[0]?.date).toBe(bars[65-count]?.date);
      expect(displayed.at(-1)?.date).toBe(bars[64]?.date);
      expect(history).toHaveLength(21);
      expect(rotationDisplaySteps([],window)).toEqual([]);
    });
  }
  it('changes the lookback for each pill while keeping the same dated chart span when history is sufficient',()=>{
    const journeys = (['1D','1W','1M'] as const).map(window => rotationFromBars(bars,window));
    for (const journey of journeys) {
      expect(journey).toHaveLength(21);
      expect(journey[0]?.date).toBe(bars[44]?.date);
      expect(journey.at(-1)?.date).toBe(bars[64]?.date);
    }
    expect(journeys[0]?.at(-1)?.change).toBeCloseTo((164/163-1)*100);
    expect(journeys[1]?.at(-1)?.change).toBeCloseTo((164/159-1)*100);
    expect(journeys[2]?.at(-1)?.change).toBeCloseTo((164/143-1)*100);
  });
  it('recomputes the rolling weekly return and independent twenty-session baseline at each dated close',()=>{
    const journey = rotationFromBars(bars,'1W');
    expect(journey).toHaveLength(21);
    expect(journey.at(-1)?.date).toBe(bars.at(-1)?.date);
    expect(journey.at(-1)?.change).toBeCloseTo((164/159-1)*100);
    expect(journey.at(-1)?.volume).toBe(1);
    expect(journey.at(-2)?.change).toBeCloseTo((163/158-1)*100);
    expect(journey.at(-1)?.quadrant).toBe(0);
  });
  it('uses twenty-one sessions for monthly rotation, not three timeframe points as successive stages',()=>{
    const journey=rotationFromBars(bars,'1M');
    expect(journey.at(-1)?.change).toBeCloseTo((164/143-1)*100);
    expect(journey.length).toBeGreaterThan(3);
  });
  it('refuses insufficient baseline, missing volume, stale closes and future history',()=>{
    expect(rotationFromBars(bars.slice(-25),'1M')).toEqual([]);
    expect(rotationFromBars(bars.map(b=>({...b,volume:0})),'1D')).toEqual([]);
    expect(tickerRotation(point,true,{...quote,closeDate:'2026-12-10'},'1W')).toEqual([]);
    const atOldClose = tickerRotation(point,true,{...quote,closeDate:bars[50]!.date},'1W');
    expect(atOldClose.at(-1)?.date).toBe(bars[50]!.date);
  });
  it('preserves backward moves and does not force the four-stage hypothesis',()=>{
    const reversal=bars.map((b,i)=>({...b,price:i>=60?130-(i-60):b.price,volume:i>=60?200:100}));
    const journey=rotationFromBars(reversal,'1D');
    expect(journey.at(-1)?.quadrant).toBe(3);
    expect(journey.some(s=>s.quadrant===0)).toBe(true);
  });
});
describe('Explainable research filters',()=>{
  it('marks Under pressure only for a falling price with at least usual volume and available dated evidence',()=>{
    const observation = (change: number, volume: number) => [{date:'2026-12-10',change,volume,quadrant:3}];
    expect(rotationSignals(observation(-2,1),observations,false).pressure).toBe(true);
    expect(rotationSignals(observation(-2,1.4),observations,false).pressure).toBe(true);
    expect(rotationSignals(observation(-2,0.99),observations,false).pressure).toBe(false);
    expect(rotationSignals(observation(0,1.4),observations,false).pressure).toBe(false);
    expect(rotationSignals(observation(2,1.4),observations,false).pressure).toBe(false);
    expect(rotationSignals([],observations,false).pressure).toBe(false);
  });
  it('shares the same covered candidates and existing signals for research counts and Radar circles',()=>{
    const candidates=rotationCandidates([point,{...point,code:'EMPTY',price:0}],[],true,{BHP:quote},'1W');
    expect(candidates.map(c=>c.point.code)).toEqual(['BHP']);
    expect(candidates[0]?.signals.expansion).toBe(true);
    expect(candidates[0]?.signals.sector).toBe(false);
    expect(rotationCandidates([point],[],true,{},'1W')[0]?.signals.expansion).toBe(false);
  });
  it('flags a recent weaker-to-steady transition only while the latest close remains steady',()=>{
    expect(rotationSignals(steps([3,2,1]),observations,false).emerging).toBe(true);
    expect(rotationSignals(steps([3,2,1,3]),observations,false).emerging).toBe(false);
    expect(rotationSignals(steps([0,1]),observations,false).emerging).toBe(false);
  });
  it('requires three observed steady closes for holding its pattern',()=>{
    expect(rotationSignals(steps([2,1,1,1]),observations,false).holding).toBe(true);
    expect(rotationSignals(steps([1,1]),observations,false).holding).toBe(false);
  });
  it('keeps expansion separate and missing evidence out of mixed and dated filters',()=>{
    expect(rotationSignals(steps([1,0]),observations,false).expansion).toBe(true);
    expect(rotationSignals([],observations,true).sector).toBe(false);
    expect(rotationSignals([],observations.map(o=>({...o,participation:false})),false).mixed).toBe(false);
    expect(rotationSignals(steps([1]),observations.map((o,i)=>({...o,point:{...o.point!,change:i===2?-2:2}})),false).mixed).toBe(true);
  });
});
describe('Sector evidence',()=>{
  it('excludes the ticker, other sectors and unavailable peers, reporting true coverage',()=>{
    const peers=[point,...['A','B','C','D'].map(code=>({...point,code})),{...point,code:'OTHER',sector:'Other'}];
    const quotes={BHP:quote,A:quote,B:quote,C:quote};
    const evidence=sectorEvidence(point,peers,true,quotes)[1]!;
    expect(evidence.covered).toBe(3);
    expect(evidence.total).toBe(4);
    expect(evidence.rising).toBe(3);
    expect(evidence.supported).toBe(true);
    expect(evidence.median).toBeCloseTo((164/159-1)*100);
  });
  it('requires at least three covered same-close peers and does not count flat prices as rising',()=>{
    const peers=['A','B','C'].map(code=>({...point,code}));
    expect(sectorEvidence(point,peers,true,{BHP:quote,A:quote,B:quote})[1]?.supported).toBe(false);
    expect(sectorEvidence(point,peers,true,{BHP:quote,A:quote,B:quote,C:{...quote,closeDate:bars[50]!.date}})[1]?.covered).toBe(2);
    const flat={...quote,daily:bars.map(b=>({...b,price:100}))};
    const e=sectorEvidence(point,peers,true,{BHP:quote,A:flat,B:flat,C:flat})[1]!;
    expect(e.rising).toBe(0);expect(e.supported).toBe(false);
  });
});
