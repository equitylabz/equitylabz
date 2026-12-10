import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { convictionGroups, tickerEvidence, evidenceVerdict, LENS_WINDOWS, type LensWindow } from '@/lib/conviction-lens';
import type { RadarPoint } from '@/lib/demo-radar';
import type { WatchlistFeedItem } from '@/lib/watchlist-feed';

const percent = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
type Props = { points: RadarPoint[]; selected: string; onSelect: (code: string) => void;
  connected: boolean; quotes: Record<string, WatchlistFeedItem>; window: LensWindow; onWindowChange: (window: LensWindow) => void };
function PriceStrip({ value, background }: { value: number; background?: number }) {
  const width = (n: number) => Math.min(Math.abs(n) / 15, 1) * 48;
  return <div className="relative my-2 h-2 rounded-full bg-background" aria-hidden="true">
    <span className="absolute left-1/2 top-0 h-2 border-l border-muted-foreground/50" />
    {background !== undefined ? <span className="absolute top-0 h-2 rounded-full bg-muted-foreground/25" style={{ left: `${background >= 0 ? 50 : 50-width(background)}%`, width: `${width(background)}%` }} /> : null}
    <span className="quadrant-bar absolute top-0 h-2 rounded-full" style={{ left: `${value >= 0 ? 50 : 50-width(value)}%`, width: `${width(value)}%` }} />
  </div>;
}
function VolumeStrip({ value }: { value: number }) {
  return <div className="relative my-2 h-2 rounded-full bg-background" aria-hidden="true">
    <span className="quadrant-bar absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(value/3,1)*100}%` }} />
    <span className="absolute top-0 h-2 border-l border-foreground" style={{ left: '33.333%' }} />
  </div>;
}
export function MomentumDistribution({ points, selected, onSelect, connected, quotes, window, onWindowChange }: Props) {
  const groups = convictionGroups(points, connected, quotes);
  const [active, setActive] = useState<number | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const focusWindow = LENS_WINDOWS.indexOf(window);
  const group = active === null ? undefined : groups[active];
  const cohort = group?.windows[focusWindow];
  const ticker = points.find(p => p.code === (focused ?? selected)) ?? points[0];
  const observations = ticker ? tickerEvidence(ticker, connected, quotes[ticker.code]) : [];
  const verdict = evidenceVerdict(observations);
  return <section aria-labelledby="momentum-title" className="space-y-4 border-b pb-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-primary">Price × participation × time</p>
        <h2 id="momentum-title" className="mt-1 flex items-center gap-2 text-2xl font-bold"><ScanLine className="size-6 text-primary" />Conviction Lens</h2>
        <p className="mt-1 text-sm text-muted-foreground">A daily move is a question. Test whether its evidence holds across time.</p></div>
      <div role="group" aria-label="Lens focus window" className="flex gap-1 rounded-xl border bg-card p-1">
        {LENS_WINDOWS.map(w => <Button key={w} size="sm" variant={window === w ? 'default' : 'ghost'} aria-pressed={window === w} aria-label={`Focus ${w} evidence`} onClick={() => onWindowChange(w)}>{w}</Button>)}
      </div>
    </div>
    <p className="text-xs text-muted-foreground">{connected ? 'Yahoo closing observations' : 'Fictional classroom observations'} · {points.length} instruments in this view. Groups are reclassified in each window; breadth is their share of covered instruments, not the whole ASX.</p>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {groups.map((g,index) => <button type="button" key={g.key} className={`momentum-card radar-${g.key} min-w-0 rounded-xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-ring`} data-active={active === index} aria-expanded={active === index} aria-controls="momentum-stocks" aria-label={`Test ${g.name}`} onClick={() => {setActive(active === index ? null : index);setShowAll(false);}}>
        <span className="quadrant-ink block min-h-12 text-sm font-bold"><span className="mr-2 text-xs opacity-60">0{index+1}</span>{g.name}</span>
        <span className="mt-3 grid grid-cols-3 gap-2">
          {g.windows.map(column => <span key={column.window} className={`min-w-0 rounded-lg p-1.5 ${window === column.window ? 'bg-card/80 ring-1 ring-border' : ''}`}>
            <span className="block text-center text-xs font-bold">{column.window}</span>
            {column.covered ? <>
              <span className="mt-3 block text-[10px] text-muted-foreground">Price</span><span className="quadrant-ink block font-mono text-xs font-semibold">{column.stocks.length ? percent(column.price) : '—'}</span>
              <PriceStrip value={column.price} />
              <span className="mt-3 block text-[10px] text-muted-foreground">RVOL</span><span className="block font-mono text-xs">{column.stocks.length ? `${column.volume.toFixed(2)}×` : '—'}</span>
              <VolumeStrip value={column.volume} />
              <span className="mt-3 block text-[10px] text-muted-foreground">Breadth</span><span className="quadrant-ink block font-mono text-sm font-bold">{Math.round(column.breadth)}%</span>
              <span className="mt-1 flex flex-wrap gap-0.5" aria-hidden="true">{Array.from({length:10},(_,i) => <span key={i} className={`size-1.5 rounded-full ${i < Math.round(column.breadth/10) ? 'quadrant-bar' : 'bg-muted-foreground/20'}`} />)}</span>
              <span className="mt-2 block text-[10px] text-muted-foreground">{column.stocks.length}/{column.covered} covered</span>
            </> : <span className="mt-4 block text-xs text-muted-foreground">History unavailable</span>}
          </span>)}
        </span>
        <span className="quadrant-ink mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-semibold">{active === index ? 'Close instruments' : 'Test this pattern'}{active === index ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}</span>
      </button>)}
    </div>
    <div id="momentum-stocks">
      {group && cohort ? <div className={`radar-${group.key} rounded-xl border bg-card p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="quadrant-ink font-bold">{group.name} · {window}</h3>{cohort.stocks.length > 8 ? <Button variant="ghost" size="sm" onClick={() => setShowAll(v => !v)}>{showAll ? 'Show fewer' : 'Show all'}</Button> : null}</div>
        <p className="mt-1 text-xs text-muted-foreground">Select an instrument to compare its three windows. No order is placed.</p>
        <div className="mt-3 flex flex-wrap gap-2">{(showAll ? cohort.stocks : cohort.stocks.slice(0,8)).map(p => <Button key={p.code} size="sm" variant={ticker?.code === p.code ? 'default' : 'outline'} aria-label={`Test ${p.code} across time`} onClick={() => setFocused(p.code)}>{p.code} <span className="font-mono">{percent(p.change)}</span></Button>)}</div>
        {!cohort.stocks.length ? <p className="mt-3 text-sm text-muted-foreground">{cohort.covered ? 'No instruments in this quadrant for this window.' : 'Dated price and volume history is not available for this window.'}</p> : null}
      </div> : null}
    </div>
    {ticker ? <div className="rounded-xl border bg-card p-4 sm:p-5" aria-label="Ticker evidence comparison">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Test this move</p><h3 className="mt-1 text-xl font-bold">{ticker.code} <span className="text-sm font-normal text-muted-foreground">{ticker.name}</span></h3></div><span className="rounded-full border bg-secondary px-3 py-1 text-xs font-semibold" role="status">{verdict}</span></div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">{observations.map(o => {
        const point = o.point;
        const g = groups.find(g => g.windows[LENS_WINDOWS.indexOf(o.window)]?.stocks.some(p => p.code === ticker.code));
        const peers = g?.windows[LENS_WINDOWS.indexOf(o.window)];
        return <div key={o.window} className={`rounded-xl border p-3 ${g ? `radar-${g.key}` : ''} ${window === o.window ? 'bg-secondary' : 'bg-muted/30'}`}>
          <div className="flex items-center justify-between"><strong className="text-sm">{o.window}</strong><span className="text-[10px] text-muted-foreground">{o.window === '1D' ? 'Last close' : o.window === '1W' ? '5 sessions' : '21 sessions'}</span></div>
          {point ? <><div className="mt-3 flex items-center justify-between text-xs"><span>Price change</span><strong className="font-mono">{percent(point.change)}</strong></div><PriceStrip value={point.change} {...(peers ? {background:peers.price} : {})} />
            <div className="mt-3 flex items-center justify-between text-xs"><span>Participation</span><strong className="font-mono">{o.participation ? `${point.volume.toFixed(2)}×` : 'Unavailable'}</strong></div>{o.participation ? <VolumeStrip value={point.volume} /> : null}
            <p className="mt-3 text-xs text-muted-foreground">{peers ? `${Math.round(peers.breadth)}% of ${peers.covered} covered instruments share this quadrant.` : 'No verified window-volume comparison.'}</p>
          </> : <p className="mt-4 text-sm text-muted-foreground">Not enough dated history.</p>}
        </div>;
      })}</div>
      <p className="mt-4 text-sm font-medium">What strengthens your thesis—and what evidence would make you reconsider?</p>
      <p className="mt-1 text-xs text-muted-foreground">{verdict === 'Evidence aligns' ? 'Price direction and above-usual participation align across all three windows. This is evidence to investigate, not a prediction.' : verdict === 'Direction holds · lighter activity' ? 'Direction persists, but activity is below usual in every window. Persistence alone does not show strong participation.' : verdict === 'Direction has reversed' ? 'The direction differs across windows. Investigate timing and disclosures before explaining the move.' : verdict === 'Not enough history' ? 'Missing price or volume history prevents a complete comparison. No confidence score is inferred.' : 'Direction or participation differs across windows. A reasoned decision to make no change is equally valid.'}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={() => onSelect(ticker.code)} aria-label={`Open ${ticker.code} ticker information`}>Open ticker information<ArrowRight className="size-4" /></Button>
    </div> : null}
    <details className="rounded-lg border bg-card px-4 py-3"><summary className="cursor-pointer text-xs font-semibold">How to read the evidence</summary><p className="mt-2 text-xs leading-relaxed text-muted-foreground">1W = 5 trading sessions; 1M = 21. Price bars extend from zero and cap visually at ±15%; exact values remain shown. RVOL compares average daily volume in the window with the preceding 20 sessions; the marker is 1× and bars cap at 3×. Grey price bars show the quadrant average. Breadth uses only instruments with both price and volume coverage; changing coverage can change the percentage. Unadjusted Yahoo closes can be affected by splits and distributions. These observations do not identify causes, prove sustainability or recommend a trade.</p></details>
  </section>;
}
