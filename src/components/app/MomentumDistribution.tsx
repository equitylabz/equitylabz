import { useId, useState } from 'react';
import { ArrowRight, Building2 } from 'lucide-react';
import { RadarIllustration, RadarSectionHeader } from './RadarVisuals';
import { Button } from '@/components/ui/button';
import { rotationCandidates, rotationDisplaySteps, ROTATION_FILTERS, ROTATION_STAGES, LENS_WINDOWS, type LensWindow, type RotationFilter } from '@/lib/conviction-lens';
import { QUADRANT_STYLE, quadrantIndex } from '@/lib/radar-view-data';
import { WATCHLIST_ITEMS } from '@/lib/watchlist-data';
import type { WatchlistFeedItem } from '@/lib/watchlist-feed';

import { useDemo } from "./DemoProvider";
import { GuestLock } from "./GuestLock";

const percent = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
const shortDate = (date: string) => `${Number(date.slice(8,10))} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(date.slice(5,7))-1] ?? ''}`;
type Props = { candidates: ReturnType<typeof rotationCandidates>; selected: string; onFocus: (code: string) => void; onSelect: (code: string) => void; onProfile: () => void;
  connected: boolean; quotes: Record<string, WatchlistFeedItem>; window: LensWindow; onWindowChange: (window: LensWindow) => void;
  filter: RotationFilter; onFilterChange: (filter: RotationFilter) => void;
  /** True while the connected close is still arriving and only sample figures are on screen. */
  loading?: boolean };

export function MomentumDistribution({ candidates, selected, onFocus, onSelect, onProfile, connected, quotes, window, onWindowChange, filter, onFilterChange, loading = false }: Props) {
  const { guest } = useDemo();
  const id = useId();
  const [inspected, setInspected] = useState<number | null>(null);
  const visible = candidates.filter(c => c.signals[filter]);
  const chosen = selected ? candidates.find(c => c.point.code === selected) : candidates[0];
  const ticker = chosen?.point;
  const steps = rotationDisplaySteps(chosen?.steps ?? [], window);
  const inspectionIndex = Math.min(inspected ?? steps.length-1,steps.length-1);
  const step = steps[inspectionIndex];
  const etf = WATCHLIST_ITEMS.find(p => p.code === ticker?.code)?.etf;
  const context = etf ? 'ETF category' : 'Classroom sector';
  const x = (i: number) => steps.length === 1 ? 415 : 155 + i*520/Math.max(steps.length-1,1);
  // Rising patterns sit at the top. Inside its band each close also rises or falls with its own price change,
  // so a ticker that stays in one pattern all week still shows its movement instead of a flat line.
  const y = (q: number) => 34+q*46;
  const span = Math.max(...steps.map(s => Math.abs(s.change)), 0.01);
  const stepY = (s: { quadrant: number; change: number }) => y(s.quadrant) + (s.change >= 0 ? 12 - 24*Math.abs(s.change)/span : -12 + 24*Math.abs(s.change)/span);
  const colour = (q: number) => `var(--radar-${q === 1 ? 'drift' : QUADRANT_STYLE[q]?.key ?? 'pressure'})`;
  const sessions = window === '1D' ? 1 : window === '1W' ? 5 : 21;
  const dateTicks = steps.length <= 5 ? steps.map((_, i) => i) : [...new Set([0, ...steps.flatMap((_, i) => i % 5 === 0 ? [i] : []), steps.length - 1])]
    .filter(i => i >= 0 && (i === steps.length - 1 || steps.length - 1 - i >= 3 || i === 0));
  if (guest) return <section id="rotation-lens" className="rounded-3xl border bg-card p-5"><RadarSectionHeader icon="rotation" title="Rotation Lens" description="Explore the full research experience when signed in." /><GuestLock title="Rotation Lens locked" /></section>;
  return <section id="rotation-lens" tabIndex={-1} aria-labelledby="rotation-title" className="scroll-mt-6 space-y-7 rounded-3xl border border-border bg-card p-4 shadow-card sm:p-6 focus-visible:outline-2 focus-visible:outline-ring">
    <RadarSectionHeader icon="rotation" id="rotation-title" title="Rotation Lens" description="Find a pattern worth investigating—not a signal to buy. Test one ticker against its peers and its own history." aside={<span className="inline-flex rounded-full border border-tone-violet/20 bg-tone-violet-soft px-3 py-2 text-xs font-bold text-tone-violet">{loading ? 'Loading closing evidence…' : connected ? 'Yahoo closing evidence' : 'Fictional classroom evidence'}</span>} />
    <div className="space-y-4 rounded-2xl border border-tone-violet/20 bg-tone-violet-soft/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Filter your research candidates</h3><span className="text-xs text-muted-foreground" role={loading ? 'status' : undefined}>{loading ? 'Loading the latest close — filter counts appear in a few seconds' : `${visible.length} of ${candidates.length} tickers · alphabetical, not ranked`}</span></div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Rotation research filters">{ROTATION_FILTERS.map(([value,label]) => <Button key={value} size="sm" variant="outline" className="rotation-research-tab" aria-pressed={filter === value} onClick={() => onFilterChange(value)}>{label}<span className="font-mono text-xs opacity-75">{loading ? '…' : candidates.filter(c => c.signals[value]).length}</span></Button>)}</div>
      <p className="flex items-center gap-2 text-xs font-semibold text-tone-violet"><span className="size-3 shrink-0 rounded-full border-2 border-tone-violet" aria-hidden="true" />Purple circles on Radar mark tickers matching the selected research filter.</p>
      <p className="text-xs text-muted-foreground">{filter === 'emerging' ? 'In Steady Uptrend now, after entering from a weaker quadrant within the last five observed closes.' : filter === 'holding' ? 'Steady Uptrend at each of the last three observed closes; lower volume does not prove sustainability.' : filter === 'sector' ? 'Ticker price is rising and more than half of at least three covered peers are rising, with a positive peer median.' : filter === 'pressure' ? 'Falling price with at least usual volume in the selected window. Investigate news, sector context and your thesis; this is not a signal to sell.' : 'Rising price with at least usual volume. Investigate the move; expansion is not necessarily a better entry.'} Dated filters use the selected {window} rolling window.</p>
      <label htmlFor={`${id}-ticker`} className="block text-xs font-semibold">Lens ticker</label>
      <select id={`${id}-ticker`} className="h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-sm" value={ticker?.code ?? ''} onChange={e => {onFocus(e.target.value);setInspected(null);}}>
        {ticker ? <option value={ticker.code}>{ticker.code} - selected ticker{!visible.some(c => c.point.code === ticker.code) ? ' (outside this filter)' : ''}</option> : null}
        {visible.filter(c => c.point.code !== ticker?.code).map(c => <option key={c.point.code} value={c.point.code}>{c.point.code} · {c.point.name}</option>)}
        {!ticker ? <option value="">No covered tickers</option> : null}
      </select>
      {visible.length === 0 && !loading ? <p role="status" className="text-sm text-muted-foreground">No tickers meet this filter with the available evidence. Your selected ticker stays visible for investigation.</p> : null}
    </div>
    {chosen && ticker ? <>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-xl font-bold">{ticker.code} <span className="text-sm font-normal text-muted-foreground">{ticker.name}</span></h3><p className="mt-1 text-xs text-muted-foreground">{context}: {ticker.sector} · {connected ? quotes[ticker.code]?.closeDate ?? 'Close date unavailable' : 'Sample close'}</p></div>
        <div role="group" aria-label="Rotation window" className="flex flex-wrap gap-1 rounded-xl border border-border p-1">{LENS_WINDOWS.map(w => <Button key={w} size="sm" variant={window === w ? 'default' : 'ghost'} aria-pressed={window === w} aria-label={`Focus ${w} evidence`} onClick={() => {onWindowChange(w);setInspected(null);}}>{w}<span className="text-[10px] opacity-75">{w === '1D' ? '1 session' : w === '1W' ? '5 sessions' : '21 sessions'}</span></Button>)}</div></div>
      <div className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-bold">{ticker.code} · Dated rotation journey · {window}</h4><span className="text-xs text-muted-foreground">{steps.length} observed {steps.length === 1 ? 'close' : 'closes'} · {window === '1D' ? 'latest close' : `last ${sessions} trading closes`}</span></div>
        <p className="mt-1 text-xs text-muted-foreground">The date axis shows {window === '1D' ? 'the latest trading close (end-of-day, not intraday)' : `the last ${sessions} trading closes`}. Each dot compares the previous {sessions === 1 ? 'session' : `${sessions} trading sessions`} at that date. {window === '1D' ? 'Choose 1W or 1M to see a dated journey.' : 'Read left to right. The band shows the pattern; the height inside a band shows how strong the price move was.'}</p>
        {steps.length ? <>
          <label htmlFor={`${id}-date`} className="mt-3 block text-xs font-semibold">Inspect rotation close</label>
          <div className="mt-2 overflow-x-auto"><div className="min-w-[480px] sm:min-w-0"><svg viewBox="0 0 720 246" className="w-full" role="img" aria-label={`${ticker.code} dated ${window} quadrant rotation`}>
            {[...ROTATION_STAGES].reverse().map(q => <g key={q}><rect x="145" y={y(q)-18} width="550" height="36" rx="8" fill={colour(q)} opacity="0.09" /><text x="0" y={y(q)+4} fontSize="11" fontWeight="600" fill="var(--foreground)">{q === 0 ? 'High expansion' : q === 1 ? 'Steady uptrend' : q === 2 ? 'Consolidation' : 'Selling pressure'}</text></g>)}
            {dateTicks.map(i => <g key={i} aria-hidden="true"><line x1={x(i)} x2={x(i)} y1="12" y2="202" stroke="var(--border)" strokeDasharray="3 4" /><line x1={x(i)} x2={x(i)} y1="202" y2="208" stroke="var(--muted-foreground)" /><text x={x(i)} y="223" textAnchor={steps.length === 1 ? 'middle' : i === 0 ? 'start' : i === steps.length - 1 ? 'end' : 'middle'} fontSize="11" fill="var(--foreground)">{shortDate(steps[i]!.date)}</text></g>)}
            <line x1="155" x2="675" y1="202" y2="202" stroke="var(--muted-foreground)" strokeWidth="1.5" />
            <text x="415" y="241" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">Trading closes · oldest → latest · non-trading days omitted</text>
            {step ? <line x1={x(inspectionIndex)} x2={x(inspectionIndex)} y1="12" y2="208" stroke="var(--primary)" strokeWidth="1.5" strokeDasharray="4 3" /> : null}
            <path d={steps.map((s,i) => `${i === 0 ? 'M' : 'L'}${x(i)},${stepY(s)}`).join(' ')} stroke="var(--muted-foreground)" strokeWidth="2" fill="none" strokeOpacity="0.5" />
            {steps.map((s,i) => <circle key={s.date} cx={x(i)} cy={stepY(s)} r={inspectionIndex === i ? 7 : 4} fill={colour(s.quadrant)} stroke="var(--card)" strokeWidth="2"><title>{`${shortDate(s.date)} · ${QUADRANT_STYLE[s.quadrant]?.name} · ${percent(s.change)} · ${s.volume.toFixed(2)}×`}</title></circle>)}
            {steps.length <= 5 ? steps.map((s,i) => <text key={s.date} x={x(i)} y={stepY(s)-11} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--foreground)" aria-hidden="true">{percent(s.change)}</text>) : null}
          </svg><input id={`${id}-date`} type="range" min="0" max={steps.length-1} value={inspectionIndex} disabled={steps.length === 1} aria-valuetext={step ? `${shortDate(step.date)} · ${QUADRANT_STYLE[step.quadrant]?.name}` : 'No close'} onChange={e => setInspected(Number(e.target.value))} className="mt-2 accent-primary" style={{marginLeft:'21.53%',width:'72.22%'}} /></div></div>
          {window === '1W' ? <div role="group" aria-label="Weekly rotation closes" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">{steps.map((s,i) => <button key={s.date} type="button" aria-label={`Inspect ${shortDate(s.date)} rotation close`} aria-pressed={inspectionIndex === i} onClick={() => setInspected(i)} className={`radar-${QUADRANT_STYLE[s.quadrant]?.key} min-w-0 rounded-lg border border-border p-3 text-left focus-visible:outline-2 focus-visible:outline-ring ${inspectionIndex === i ? 'ring-2 ring-primary/50' : ''}`}><span className="block text-xs font-bold">{shortDate(s.date)}</span><span className="quadrant-ink mt-1 block text-xs font-semibold">{QUADRANT_STYLE[s.quadrant]?.name}</span><span className="mt-2 block font-mono text-xs">{percent(s.change)}</span><span className="block font-mono text-xs text-muted-foreground">{s.volume.toFixed(2)}× volume</span></button>)}</div> : null}
          {step ? <p role="status" className={`radar-${QUADRANT_STYLE[step.quadrant]?.key} mt-2 rounded-lg border border-border p-3 text-sm`}><strong className="quadrant-ink">{shortDate(step.date)} · {QUADRANT_STYLE[step.quadrant]?.name}</strong><span className="ml-2 font-mono">{percent(step.change)} · {step.volume.toFixed(2)}× volume</span></p> : null}
        </> : <p className="mt-4 rounded-lg bg-muted p-4 text-sm text-muted-foreground">Dated rotation unavailable. Matching closes and a complete 20-session volume baseline are needed; no journey is inferred from today’s quadrant.</p>}
        <p className="mt-3 text-xs text-muted-foreground">Selling pressure → consolidation → steady uptrend → expansion is a hypothesis to test—not an inevitable cycle.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-3" aria-label="Ticker and sector evidence">{chosen.observations.map(o => {
        const peer = chosen.sector.find(s => s.window === o.window);
        const q = o.point && o.participation ? QUADRANT_STYLE[quadrantIndex(o.point)] : undefined;
        return <article key={o.window} className={`${q ? `radar-${q.key}` : ''} min-w-0 rounded-xl border border-border p-4 ${window === o.window ? 'ring-2 ring-primary/40' : ''}`}>
          <div className="flex items-center justify-between"><h4 className="font-bold">{o.window}</h4><span className="text-xs text-muted-foreground">{o.window === '1D' ? 'Last close' : o.window === '1W' ? '5 sessions' : '21 sessions'}</span></div>
          <p className="quadrant-ink mt-3 min-h-10 text-sm font-bold">{q?.name ?? 'Incomplete quadrant evidence'}</p>
          <dl className="mt-2 space-y-2 text-xs"><div className="flex justify-between gap-2"><dt>Ticker price</dt><dd className="font-mono font-bold">{o.point ? percent(o.point.change) : 'Unavailable'}</dd></div><div className="flex justify-between gap-2"><dt>Participation</dt><dd className="font-mono font-bold">{o.point && o.participation ? `${o.point.volume.toFixed(2)}×` : 'Unavailable'}</dd></div></dl>
          <div className="mt-4 border-t border-border pt-3"><p className="text-xs font-bold">{etf ? 'Category peers' : 'Sector peers'} · excluding {ticker.code}</p><p className="mt-2 text-xs text-muted-foreground">{peer?.covered ?? 0} of {peer?.total ?? 0} peers covered</p>
            {peer?.covered ? <><div className="mt-2 flex justify-between gap-2 text-xs"><span>Peer median</span><strong className="font-mono">{percent(peer.median ?? 0)}</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true"><div className="h-full rounded-full bg-primary" style={{width:`${peer.rising/peer.covered*100}%`}} /></div><p className="mt-2 text-xs">{peer.rising}/{peer.covered} rising · {peer.advancing}/{peer.covered} in uptrend or expansion</p><p className="mt-2 text-xs font-semibold">{peer.supported ? 'Peer improvement is broad' : peer.covered < 3 ? 'Too few peers to assess broad support' : 'Broad improvement not established'}</p></> : <p className="mt-2 text-xs text-muted-foreground">Peer evidence unavailable for this window.</p>}
          </div>
        </article>;
      })}</div>
      <div className="rounded-2xl border border-tone-emerald/20 bg-tone-emerald-soft p-5"><div className="flex items-center gap-4"><RadarIllustration name="thesis" className="size-16" /><h4 className="text-xl font-extrabold">Build a reasoned thesis</h4></div><div className="mt-5 grid gap-5 sm:grid-cols-2">{[
        ['Observe', 'Which dated transition improved or weakened the pattern?'],['Support', 'Does weekly/monthly evidence and the sector support the daily move?'],['Challenge', 'Could news, a distribution or a company-specific event contradict it?'],['Reconsider', 'What change would make you review your decision?'],
      ].map(([title,question]) => <div key={title}><p className="text-xs font-bold uppercase tracking-wide text-primary">{title}</p><p className="mt-1 text-sm">{question}</p></div>)}</div><p className="mt-4 text-xs text-muted-foreground">Steady Uptrend is a research candidate, not a purchase recommendation. Keeping your portfolio unchanged is equally valid. No conviction score or order is generated.</p><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => onSelect(ticker.code)}>Open pre-purchase review<ArrowRight className="size-4" /></Button><Button variant="outline" size="sm" onClick={onProfile}><Building2 className="size-4" />Check company profile</Button></div></div>
    </> : <p className="text-sm text-muted-foreground">Select a view with covered individual tickers to investigate their rotation.</p>}
    <details className="rounded-lg border border-border px-4 py-3"><summary className="cursor-pointer text-xs font-semibold">How rotation and filters are calculated</summary><p className="mt-2 text-xs leading-relaxed text-muted-foreground">1D, 1W and 1M end at the same close; they are not successive stages. Journey markers recompute the selected window at each historical close. Price is the window return; RVOL is average volume divided by the preceding 20-session average. Quadrants use zero price change and 1× volume boundaries, exactly as Radar does. Sector-supported requires a rising ticker, at least three same-date covered peers, more than half rising and a positive peer median. Sector labels are classroom classifications; ETF categories are not economic sectors. Missing evidence never qualifies a dated filter. Unadjusted closes can be affected by splits and distributions. Price and volume do not establish causes, sustainability or future returns.</p></details>
  </section>;
}
