import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Newspaper, FileCheck2 } from 'lucide-react';
import type { WatchlistFeedItem } from '@/lib/watchlist-feed';
import type { FeedSource } from '@/lib/portfolio';
import { fallbackIntelligence, validatedIntelligence, type IntelligenceCard } from '@/lib/ticker-intelligence';

function SummaryCard({ title, card, news }: { title: string; card: IntelligenceCard; news: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const reduced = useReducedMotion();
  const Icon = news ? Newspaper : FileCheck2;
  return <section aria-label={title} className="min-w-0 rounded-xl border bg-card/85 p-3 backdrop-blur-md">
    <header className="flex items-start gap-2">
      <span className="rounded-lg bg-tone-violet-soft p-2 text-tone-violet"><Icon className="size-4" strokeWidth={2.5} /></span>
      <div className="min-w-0"><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 break-words font-mono text-[10px] tabular-nums text-muted-foreground">{card.source} · {card.date}</p></div>
    </header>
    {!news && card.available ? <span className="mt-2 inline-block rounded-full bg-tone-teal-soft px-2 py-1 font-mono text-[10px] text-tone-teal">{card.category}</span> : null}
    <p className="mt-2 text-[10px] font-semibold text-muted-foreground">{card.basis === 'sample' ? 'Fictional classroom scenario' : !card.available ? 'Coverage unavailable' : card.basis === 'ai' ? 'AI educational summary · supplied text only' : 'Headline / excerpt brief · full text not supplied'}</p>
    <motion.div layout={!reduced} transition={{ duration: reduced ? 0 : .2 }}>
      <p id={id} className={`mt-2 break-words text-xs leading-relaxed ${open ? '' : 'line-clamp-2'}`}>{card.summary}</p>
      {open ? <motion.p initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} className="mt-3 rounded-lg bg-tone-violet-soft p-2 text-xs leading-relaxed"><strong className="text-tone-violet">{news ? 'Radar Context' : 'Why It Matters'}: </strong>{card.context}</motion.p> : null}
    </motion.div>
    <button type="button" aria-label={`${open ? 'Show less' : 'Read more'} ${title}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-1 block min-h-9 ml-auto rounded px-2 text-xs font-bold text-tone-violet focus-visible:outline-2 focus-visible:outline-ring">{open ? 'Show less' : '...more'}</button>
  </section>;
}
export function TickerIntelligenceCards({ code, quote, source }: { code: string; quote?: WatchlistFeedItem | undefined; source: FeedSource }) {
  const data = (source !== 'sample' && validatedIntelligence(quote?.intelligence)) || fallbackIntelligence(code, quote, source === 'sample');
  return <section aria-label={`${code} news and announcements`} className="@container space-y-2 text-foreground">
    <p className="text-xs font-bold">{code} · News & company announcements</p>
    <div className="grid gap-3 @min-[600px]:grid-cols-2"><SummaryCard title="Ticker News Summary" card={data.news} news /><SummaryCard title="ASX Announcement Summary" card={data.announcement} news={false} /></div>
    <p className="text-[11px] leading-relaxed text-muted-foreground">In-app educational summaries • External web links disabled for school network safety.</p>
  </section>;
}
