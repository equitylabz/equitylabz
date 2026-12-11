import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Newspaper, ScanLine } from 'lucide-react';
import type { WatchlistFeedItem } from '@/lib/watchlist-feed';
import type { FeedSource } from '@/lib/portfolio';
import { articleFallback, fallbackIntelligence, learningBrief, summarySentenceCount, suppliedArticles, validatedIntelligence, type IntelligenceCard } from '@/lib/ticker-intelligence';
import { headlineNamesCompany, tickerNewsEvidence } from '@/lib/ticker-news';
import { useDemo } from './DemoProvider';
import { DemoLink } from './DemoLink';
import { Button } from '@/components/ui/button';

function SummaryCard({card,code,quote,source,quotes}:{card:IntelligenceCard;code:string;quote:WatchlistFeedItem | undefined;source:FeedSource;quotes:Record<string,WatchlistFeedItem>}) {
  const [open,setOpen] = useState(false);
  const [learn,setLearn] = useState(false);
  const [response,setResponse] = useState('');
  const id=useId();
  const reduced=useReducedMotion();
  const {state}=useDemo();
  const brief=learningBrief(card,true);
  const evidence=tickerNewsEvidence(code,quote,quotes);
  const held=state.holdings[code] ?? 0;
  const count=summarySentenceCount(card.summary);
  return <article aria-label={card.headline || 'Ticker News Summary'} className="min-w-0 rounded-xl border bg-card/90 p-4 sm:p-5">
    <p className="text-[10px] font-bold uppercase tracking-wider text-tone-violet">Company news · {code}</p>
    {card.available ? <p className="mt-1 text-[10px] font-semibold text-muted-foreground">{headlineNamesCompany(code,card.headline ?? '') ? 'Company named in the headline' : 'Yahoo-tagged ticker · broader story context may apply'}</p> : null}
    <h3 className="mt-2 text-lg font-extrabold leading-snug">{card.headline || `${code} · Supplied company story`}</h3>
    <p className="mt-2 break-words font-mono text-xs text-muted-foreground">{card.source} · {card.date}</p>
    {card.basis === 'ai' ? <p className="mt-1 text-[11px] text-muted-foreground">AI educational summary · supplied source text only</p> : null}
    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold"><span className="rounded-full bg-tone-violet-soft px-3 py-1 text-tone-violet">{card.basis === 'sample' ? 'Fictional classroom scenario' : !card.available ? 'News coverage unavailable' : card.depth === 'full' ? `${count}-sentence source-backed summary` : 'Headline / excerpt coverage'}</span><span className="rounded-full bg-muted px-3 py-1">{held > 0 ? `Your holding · ${held} shares` : state.watchlist.includes(code) ? 'On your Watchlist' : 'Research ticker'}</span></div>
    {!open ? <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{card.summary}</p> : null}
    <Button variant="outline" type="button" aria-label={`${open ? 'Show less' : 'Read more'} Ticker News Summary`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-3 min-h-11">{open ? 'Close story' : 'Read news summary'}<ArrowRight className="size-4" /></Button>
    {open ? <motion.div id={id} initial={{opacity:reduced ? 1 : 0}} animate={{opacity:1}} className="mt-5 space-y-5">
      <section><h4 className="font-bold">The story · what happened</h4><div className="mt-2 space-y-3 text-sm leading-relaxed">{card.summary.split(/\n\s*\n/).map((paragraph,index) => <p key={index}>{paragraph}</p>)}</div>
        {card.available && card.depth !== 'full' && card.basis !== 'sample' ? <p className="mt-3 rounded-lg border border-dashed p-3 text-xs text-muted-foreground">Limited source text: a ten-sentence factual summary is not available for this story. We do not turn a headline into invented reporting.</p> : null}
      </section>
      <section aria-label={`${code} market evidence`} className="rounded-xl bg-tone-violet-soft p-4">
        <h4 className="flex items-center gap-2 font-bold text-tone-violet"><ScanLine className="size-4" />How does this connect to {code}?</h4>
        <p className="mt-2 text-sm">{evidence.name} · {evidence.sector}. {held > 0 ? 'You already hold this ticker: test whether the reported event changes an assumption in your thesis.' : 'You are researching this ticker: look for evidence that supports or challenges your idea before any practice order.'}</p>
        <p className="mt-2 text-xs font-semibold text-muted-foreground">Market observations · {source.toUpperCase()} · close {quote?.closeDate || 'not supplied'} · not proof the story caused a move</p>
        {quote ? <div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-lg bg-card p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">Close change</p><p className={`mt-1 font-mono font-bold ${quote.change >= 0 ? 'text-primary' : 'text-destructive'}`}>{quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)}%</p></div><div className="rounded-lg bg-card p-3"><p className="text-[10px] font-bold uppercase text-muted-foreground">Last-close volume</p><p className="mt-1 font-mono font-bold">{quote.relativeVolume.toFixed(2)}× usual</p></div></div> : null}
        <div className="mt-3 grid grid-cols-3 gap-2">{evidence.windows.map(({window,observation}) => <div key={window} className="min-w-0 rounded-lg border bg-card p-2"><p className="text-xs font-bold">{window}</p><p className="mt-1 font-mono text-xs font-bold">{observation ? `${observation.change >= 0 ? '+' : ''}${observation.change.toFixed(2)}%` : 'Not supplied'}</p><p className="mt-1 text-[10px] text-muted-foreground">{observation ? `${observation.volume.toFixed(2)}× window volume` : 'Matching history needed'}</p></div>)}</div>
        <p className="mt-3 text-xs text-muted-foreground">{evidence.peers ? `${evidence.rising} of ${evidence.peers} covered ${evidence.sector} peers rose at the same close (${evidence.peers}/${evidence.total} catalog coverage).` : 'Same-close sector peer coverage is not supplied in this view.'} The 1D, 1W and 1M windows overlap; they are not a timeline of separate events.</p>
        <Button asChild variant="outline" size="sm" className="mt-3 min-h-11"><DemoLink to="/radar">Explore Rotation Lens<ArrowRight className="size-4" /></DemoLink></Button>
      </section>
      <Button variant="outline" type="button" aria-expanded={learn} onClick={() => setLearn(!learn)} className="min-h-11 whitespace-normal">{learn ? 'Close Learning Brief' : 'Connect this story to my thesis'}</Button>
      {learn ? <section aria-label="Learning Brief" className="space-y-4 rounded-xl border p-4"><h4 className="font-bold text-tone-violet">Learning Brief · your decision lab</h4><p className="text-xs text-muted-foreground">Educational interpretation and questions · not additional reporting or a buy/sell recommendation</p>
        <div><h5 className="font-bold">Why it matters</h5><p className="mt-1 text-sm leading-relaxed">{brief.matters}</p></div>
        <div><h5 className="font-bold">Ticker & sector connection</h5><p className="mt-1 text-sm leading-relaxed">{brief.connection}</p></div>
        <div><h5 className="font-bold">Check the Radar</h5><p className="mt-1 text-sm leading-relaxed">{card.context || brief.radar}</p></div>
        <div><h5 className="font-bold">Your reflection</h5><p className="mt-1 text-sm leading-relaxed">{brief.reflection}</p></div>
        <p className="text-sm font-bold">What would you investigate next?</p><div className="flex flex-wrap gap-2">{['Keep my thesis under review','Investigate the risks','Check missing facts'].map(choice => <Button key={choice} type="button" size="sm" variant={response === choice ? 'secondary' : 'outline'} aria-pressed={response === choice} onClick={() => setResponse(choice)} className="min-h-11 h-auto whitespace-normal">{choice}</Button>)}</div>
        {response ? <p role="status" className="rounded-lg bg-tone-violet-soft p-3 text-sm">{response === 'Investigate the risks' ? `For ${code}, separate the risk actually reported from a risk you are inferring. What source detail or next close would challenge your interpretation?` : response === 'Check missing facts' ? 'List what the supplied article does not establish. Missing source text is a reason to wait for evidence, not to guess.' : `What assumption in your ${code} thesis remains supported, and what observation would make you reconsider? Leaving the portfolio unchanged is valid.`}</p> : null}
        <p className="text-xs text-muted-foreground">Exploration only · your choice is not saved, does not place an order and awards no XP.</p>
      </section> : null}
      <section className="border-t pt-3"><h4 className="text-sm font-bold">Evidence limits</h4><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{brief.limits}</p></section>
    </motion.div> : null}
  </article>;
}
export function TickerIntelligenceCards({code,quote,source,quotes={}}:{code:string;quote?:WatchlistFeedItem | undefined;source:FeedSource;quotes?:Record<string,WatchlistFeedItem>}) {
  const data=(source !== 'sample' && validatedIntelligence(quote?.intelligence)) || fallbackIntelligence(code,quote,source === 'sample');
  const supplied=quote ? suppliedArticles(quote).filter(a => a.kind === 'news') : [];
  const cards=(supplied.length ? supplied.map((article,index) => {
    const cached=data.articles?.find(a => a.kind === 'news' && a.card.headline === article.headline && a.card.date === article.date)?.card;
    return cached ?? (index === 0 && data.news.date === article.date ? {...data.news,headline:article.headline} : articleFallback(code,article));
  }) : [data.news]).sort((a,b)=>Number(headlineNamesCompany(code,b.headline ?? ''))-Number(headlineNamesCompany(code,a.headline ?? '')) || b.date.localeCompare(a.date));
  return <section aria-label={`${code} company news reader`} className="@container min-w-0 space-y-3 text-foreground">
    <div className="flex flex-wrap items-center gap-2"><Newspaper className="size-4 text-tone-violet" /><p className="text-sm font-bold">{code} · Company news</p><span className="text-xs text-muted-foreground">{supplied.length} supplied {supplied.length === 1 ? 'article' : 'articles'}</span></div>
    {cards.map((card,index) => <SummaryCard key={`${card.headline}-${card.date}-${index}`} card={card} code={code} quote={quote} source={source} quotes={quotes} />)}
    <p className="text-[11px] leading-relaxed text-muted-foreground">Source names and dates stay in-app. External news links are disabled. No matched story is a coverage gap—not proof that nothing happened.</p>
  </section>;
}
