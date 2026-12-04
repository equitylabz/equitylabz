import { ShieldCheck, ArrowUpRight } from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { CoachAvatar, CoachPresence } from "./CoachAvatar";
import { useDemo } from "./DemoProvider";
import { DemoLink } from "./DemoLink";
import { CoachConversation } from "./CoachConversation";
import { PortfolioCoachingNotes } from "./PortfolioCoach";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useMarketFeed } from "@/hooks/use-market-feed";
import { isPortfolioFeed, samplePortfolioFeed } from "@/lib/portfolio";
import { isWatchlistFeed, sampleWatchlistFeed } from "@/lib/watchlist-feed";

export function CoachButton() {
  const { requestCoach, coachIdentity } = useDemo();
  return <Button variant="outline" size="sm" className="h-auto min-h-11 gap-2 whitespace-normal px-2 text-tone-teal" onClick={() => requestCoach()}><CoachAvatar identity={coachIdentity} size="sm" /><span>Ask {coachIdentity.nickname}</span></Button>;
}

export function FloatingCoachButton() {
  const { requestCoach, coachIdentity, coachOpen, coachIdentityLoading } = useDemo();
  if (coachIdentityLoading) return <div className="fixed bottom-5 right-5 z-40 size-14 animate-pulse rounded-full bg-muted motion-reduce:animate-none" role="status" aria-label="Loading Equity Coach" />;
  return (
    <button type="button" onClick={() => requestCoach()} className="fixed bottom-5 right-5 z-40 flex min-h-14 items-center gap-2 rounded-full border border-primary bg-card p-2 pr-3 shadow-home-glow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label={`Open your Equity Coach, ${coachIdentity.nickname}, with this page's context`} aria-expanded={coachOpen}>
      <span className="relative"><CoachAvatar identity={coachIdentity} /><span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-primary" aria-hidden /></span>
      <span className="hidden text-left sm:block"><span className="block text-xs font-bold">{coachIdentity.nickname}</span><span className="block text-[10px] text-muted-foreground">Equity Coach</span></span>
    </button>
  );
}

export function SimulationCoachDrawer() {
  const { state, coachIdentity, coachOpen, setCoachOpen, coachPrompt, activeModule, coachWorkspace } = useDemo();
  const pathname = useLocation({ select: (location) => location.pathname });
  const isPortfolio = pathname === "/portfolio";
  const isWatchlist = pathname === "/watchlist";
  const feed = useMarketFeed("portfolio", samplePortfolioFeed(state.day), isPortfolioFeed);
  const watchlistFeed = useMarketFeed("watchlist", sampleWatchlistFeed(state.day), isWatchlistFeed);
  const watchlistQuote = isWatchlist ? watchlistFeed.data.items[coachWorkspace.draft.code] : undefined;
  const observationOverride = watchlistQuote ? { code: coachWorkspace.draft.code, price: watchlistQuote.price, change: watchlistQuote.change, volume: watchlistQuote.relativeVolume, label: watchlistFeed.data.closeDate } : undefined;
  return (
    <Sheet open={coachOpen} onOpenChange={setCoachOpen}>
      <SheetContent side="right" className="flex h-dvh w-full flex-col gap-4 p-4 sm:max-w-xl">
        <div className="pr-8"><SheetTitle><CoachPresence identity={coachIdentity} /></SheetTitle><SheetDescription className="mt-2">Rule-based classroom coach · no student text sent to AI</SheetDescription></div>
        <div className="flex gap-2 border-l-2 border-tone-emerald bg-tone-emerald-soft p-3 text-xs leading-relaxed"><ShieldCheck className="size-4 shrink-0 text-tone-emerald" /><p>Education only. No recommendations, price predictions or personal financial advice. The 40% ETF target is a gentle reminder, not an order block.</p></div>
        <Button asChild variant="outline" className="shrink-0"><DemoLink to="/coach" onClick={() => setCoachOpen(false)}>Briefing, questions & thesis workshop<ArrowUpRight /></DemoLink></Button>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {isPortfolio ? <PortfolioCoachingNotes state={state} feed={feed.data} source={feed.source} /> : null}
          <CoachConversation key={`${coachOpen}-${coachPrompt}-${activeModule}-${coachWorkspace.draft.code}`} initialPrompt={coachPrompt} compact priceOverrides={isWatchlist ? Object.fromEntries(Object.entries(watchlistFeed.data.items).map(([code, item]) => [code, item.price])) : {}} {...(observationOverride ? { observationOverride } : {})} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
