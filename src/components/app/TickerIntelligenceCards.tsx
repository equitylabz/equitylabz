import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Newspaper, ScanLine } from 'lucide-react';
import type { WatchlistFeedItem } from '@/lib/watchlist-feed';
import type { FeedSource } from '@/lib/portfolio';
import { learningBrief, summarySentenceCount, type IntelligenceCard } from '@/lib/ticker-intelligence';
import { companyNewsCards, headlineNamesCompany, newsReadingParagraphs, tickerNewsEvidence } from '@/lib/ticker-news';
import { useDemo } from './DemoProvider';
import { DemoLink } from './DemoLink';
import { Button } from '@/components/ui/button';

import { GuestLock } from "./GuestLock";

function SummaryCard({card,code,quote,source,quotes}:{card:IntelligenceCard;code:string;quote:WatchlistFeedItem | undefined;source:FeedSource;quotes:Record<string,WatchlistFeedItem>}) {
  const [open,setOpen] = useState(false);
  const id=useId();
  const reduced=useReducedMotion();
  const {state,guest}=useDemo();
  const brief=learningBrief(card,true);
  const evidence=tickerNewsEvidence(code,quote,quotes);
  const held=state.holdings[code] ?? 0;
  const paragraphs=newsReadingParagraphs(card.summary);
  const count=summarySentenceCount(paragraphs.join(' '));
  return <article aria-label={card.headline || 'Ticker News Summary'} className="min-w-0 rounded-xl border bg-card/90 p-4 sm:p-5">
    <p className="text-[10px] font-bold uppercase tracking-wider text-tone-violet">Company news · {code}</p>
    {card.available ? <p className="mt-1 text-[10px] font-semibold text-muted-foreground">{headlineNamesCompany(code,card.headline ?? '') ? 'Company named in the headline' : 'Yahoo-tagged ticker · broader story context may apply'}</p> : null}
    <h3 className="mt-2 text-lg font-extrabold leading-snug">{card.headline || `${code} · Supplied company story`}</h3>
    <p className="mt-2 break-words font-mono text-xs text-muted-foreground">{card.source} · {card.date}</p>
    {card.basis === 'ai' ? <p className="mt-1 text-[11px] text-muted-foreground">AI educational summary · supplied source text only</p> : null}
    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold"><span className="rounded-full bg-tone-violet-soft px-3 py-1 text-tone-violet">{card.basis === 'sample' ? 'Fictional classroom scenario' : !card.available ? 'News coverage unavailable' : card.depth === 'full' ? `${count}-sentence source-backed summary` : 'Headline / excerpt coverage'}</span><span className="rounded-full bg-muted px-3 py-1">{held > 0 ? `Your holding · ${held} shares` : state.watchlist.includes(code) ? 'On your Watchlist' : 'Research ticker'}</span></div>
    <Button variant="outline" type="button" aria-label={`${open ? 'Show less' : 'Read more'} Ticker News Summary`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-3 min-h-11">{open ? 'Close story' : 'Read news summary'}<ArrowRight className="size-4" /></Button>
    {open ? <motion.div id={id} initial={{opacity:reduced ? 1 : 0}} animate={{opacity:1}} className="mt-4 space-y-5 rounded-xl border bg-background p-4 sm:p-6">
      <section><h4 className="font-bold">What happened</h4><div className="mt-3 max-w-prose space-y-4 text-base leading-7">{paragraphs.map((paragraph,index) => <p key={index}>{paragraph}</p>)}</div>
        {card.available && card.depth !== 'full' && card.basis !== 'sample' ? <p className="mt-3 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">Only the supplied headline or excerpt is available, not the full article. This shorter summary does not fill the gaps with assumptions.</p> : null}
      </section>
      <section aria-label={`${code} market evidence`} className="rounded-xl bg-tone-violet-soft p-4">
        <h4 className="flex items-center gap-2 font-bold text-tone-violet"><ScanLine className="size-4" />How does this connect to {code}?</h4>
        <p className="mt-2 text-sm">{evidence.name} · {evidence.sector}. {held > 0 ? 'This company is in your portfolio.' : 'This ticker is part of your research.'}</p>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">Market observations · {source.toUpperCase()} · close {quote?.closeDate || 'not supplied'} · not proof the story caused a move</p>
        {card.available && quote?.closeDate && <p className="mt-2 text-xs font-semibold">Article published {card.date} · market close {quote.closeDate}. These dates may differ; the latest close is not an event-response calculation.</p>}
        {quote ? <div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-lg bg-card p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">Close change</p><p className={`mt-1 font-mono font-bold ${quote.change >= 0 ? 'text-primary' : 'text-destructive'}`}>{quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)}%</p></div><div className="rounded-lg bg-card p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">Last-close volume</p><p className="mt-1 font-mono font-bold">{quote.relativeVolume.toFixed(2)}× usual</p></div></div> : null}
        <div className="mt-3 grid grid-cols-3 gap-2">{evidence.windows.map(({window,observation}) => <div key={window} className="min-w-0 rounded-lg border bg-card p-2"><p className="text-xs font-bold">{window}</p><p className="mt-1 font-mono text-xs font-bold">{observation ? `${observation.change >= 0 ? '+' : ''}${observation.change.toFixed(2)}%` : 'Not supplied'}</p><p className="mt-1 text-[10px] text-muted-foreground">{observation ? `${observation.volume.toFixed(2)}× window volume` : 'Matching history needed'}</p></div>)}</div>
        <p className="mt-3 text-xs text-muted-foreground">{evidence.peers ? `${evidence.rising} of ${evidence.peers} covered ${evidence.sector} peers rose at the same close (${evidence.peers}/${evidence.total} catalog coverage).` : 'Same-close sector peer coverage is not supplied in this view.'} The 1D, 1W and 1M windows overlap; they are not a timeline of separate events.</p>
        {guest ? <GuestLock title="Rotation Lens locked" /> : <Button asChild variant="outline" size="sm" className="mt-3 min-h-11"><DemoLink to="/radar">Explore Rotation Lens<ArrowRight className="size-4" /></DemoLink></Button>}
      </section>
      <section className="max-w-prose space-y-4">
        <div><h4 className="font-bold">Why it could matter to this company</h4><p className="mt-1 text-xs font-semibold text-tone-violet">Educational interpretation · not additional reporting</p><p className="mt-2 text-sm leading-7">{card.learning?.matters || 'The supplied text does not establish the financial effect on this company. Look for reported changes to revenue, costs, funding or operations before drawing a conclusion.'}</p>{card.learning?.connection ? <p className="mt-2 text-sm leading-7">{card.learning.connection}</p> : null}</div>
        <div><h4 className="font-bold">What to watch next</h4><p className="mt-2 text-sm leading-7">{card.learning?.reflection || 'No company-specific follow-up detail was supplied. Check for a dated update with figures or confirmed terms; an older headline and the latest price move are not enough to establish an impact. Keeping your portfolio unchanged is a valid choice.'}</p></div>
      </section>
      <section className="border-t pt-3"><h4 className="text-sm font-bold">Evidence limits</h4><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{brief.limits}</p></section>
    </motion.div> : null}
  </article>;
}
export function TickerIntelligenceCards({code,quote,source,quotes={}}:{code:string;quote?:WatchlistFeedItem | undefined;source:FeedSource;quotes?:Record<string,WatchlistFeedItem>}) {
  const cards=companyNewsCards(code,quote,source === 'sample');
  const available=cards.filter(card => card.available).length;
  return <section aria-label={`${code} company news reader`} className="@container min-w-0 space-y-3 text-foreground">
    <div className="flex flex-wrap items-center gap-2"><Newspaper className="size-4 text-tone-violet" /><p className="text-sm font-bold">{code} · Company news</p><span className="text-xs text-muted-foreground">{available ? `${available} ${available === 1 ? 'article' : 'articles'} · up to 2 per ticker` : 'No matched articles'}</span></div>
    {cards.map((card,index) => <SummaryCard key={`${card.headline}-${card.date}-${index}`} card={card} code={code} quote={quote} source={source} quotes={quotes} />)}
    <p className="text-[11px] leading-relaxed text-muted-foreground">Source names and dates stay in-app. External news links are disabled. No matched story is a coverage gap—not proof that nothing happened.</p>
  </section>;
}
