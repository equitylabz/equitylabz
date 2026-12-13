import { useId, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { useDemo } from './DemoProvider';
import { TickerIntelligenceCards } from './TickerIntelligenceCards';
import { personalNewsCodes } from '@/lib/ticker-news';
import type { WatchlistFeed } from '@/lib/watchlist-feed';
import type { FeedSource } from '@/lib/portfolio';

export function PersonalTickerNews({feed,source,holdings,loading=false}:{feed:WatchlistFeed;source:FeedSource;holdings?:Record<string,number>;loading?:boolean}) {
  const {state} = useDemo();
  const codes = personalNewsCodes(holdings ?? state.holdings,state.watchlist);
  const [chosen,setChosen] = useState('');
  const selected = codes.includes(chosen) ? chosen : '';
  const readerId = useId();
  return <section aria-label="Your company newsroom" className="min-w-0 rounded-2xl border bg-card/95 p-4 shadow-card sm:px-6">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-tone-violet-soft p-3 text-tone-violet"><Newspaper className="size-6" /></span><div className="min-w-0"><h2 className="text-xl font-bold">Your company newsroom</h2><p className="mt-1 text-sm text-muted-foreground">Your holdings + saved Watchlist. Select a ticker to open up to two company stories.</p></div></div>
    {codes.length ? <><div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Your news tickers">{codes.map(code => <button key={code} type="button" aria-pressed={code === selected} aria-expanded={code === selected} aria-controls={readerId} onClick={() => setChosen(code === selected ? '' : code)} className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-bold ${code === selected ? 'bg-tone-violet text-primary-foreground' : 'bg-tone-violet-soft text-tone-violet'}`}>{code}<span className="ml-2 text-[10px]">{(holdings ?? state.holdings)[code] ? 'Held' : 'Watching'}</span></button>)}</div>
      {selected ? <div id={readerId} className="mt-4 border-t pt-4">{loading ? <p role="status" className="text-sm text-muted-foreground">Checking your saved company news…</p> : <TickerIntelligenceCards key={selected} code={selected} quote={feed.items[selected]} source={source} quotes={feed.items} />}</div> : null}</> : <p className="mt-4 text-sm text-muted-foreground">Save a ticker to your Watchlist or add a holding to personalise this newsroom.</p>}
  </section>;
}