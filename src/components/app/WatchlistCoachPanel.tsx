import { MessageCircleQuestion, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoachAvatar } from "./CoachAvatar";
import { useDemo } from "./DemoProvider";
import { watchlistCoachTip, type WatchlistItem } from "@/lib/watchlist-data";
import type { WatchlistFeedItem } from "@/lib/watchlist-feed";

export function WatchlistCoachPanel({ item, quote }: { item: WatchlistItem; quote: WatchlistFeedItem }) {
  const { coachIdentity, requestCoach } = useDemo();
  return <section aria-labelledby="watchlist-coach-title" className="rounded-2xl border-2 border-primary/30 bg-card p-4 shadow-card sm:p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <CoachAvatar identity={coachIdentity} />
      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 id="watchlist-coach-title" className="font-bold">{coachIdentity.nickname} · your {coachIdentity.personality} Coach</h2><span className="rounded-full bg-tone-violet-soft px-2 py-1 text-[10px] font-bold text-tone-violet">{item.code} selected</span></div>
        <p className="mt-2 text-sm leading-relaxed">{watchlistCoachTip(item, quote)}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">News check: {quote.news.headline}. {quote.news.why}</p>
        <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => requestCoach("Explain price and relative volume", 5, item.code)}><MessageCircleQuestion />Ask about {item.code}</Button><span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-primary" />Education only—not financial advice.</span></div>
      </div>
    </div>
  </section>;
}
