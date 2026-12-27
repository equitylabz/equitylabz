import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { authenticateCronRequest } from '@/integrations/supabase/cron-auth';
import { continueAfterResponse } from '@/lib/background.server';
import { FEED_WEBHOOK_BASE } from '@/lib/market-feed-endpoint';
import { isWatchlistFeed } from '@/lib/watchlist-feed';

export const Route = createFileRoute('/api/public/sync-ticker-intelligence')({
  staticData: { sitemap: false },server:{handlers:{POST:async({request})=>{
  const failure = await authenticateCronRequest(request);
  if (failure) return failure;
  if (!z.object({kind:z.literal('ticker-intelligence')}).safeParse(await request.json().catch(()=>null)).success)
    return Response.json({error:'Invalid summary sync request.'},{status:400});
  const key = process.env['N8N_API_KEY'];
  const gatewayKey = process.env['LOVABLE_API_KEY'];
  if (!key || !gatewayKey) return Response.json({error:'The market connection is unavailable.'},{status:503});
  const run = async () => {
    const response = await fetch(`${FEED_WEBHOOK_BASE}watchlist`,{headers:{Authorization:`Bearer ${gatewayKey}`,'X-Connection-Api-Key':key},signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw new Error('The saved news feed is unavailable.');
    const feed:unknown = await response.json();
    if (!isWatchlistFeed(feed)) throw new Error('The saved news feed is invalid.');
    const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
    const {syncTickerIntelligence} = await import('@/lib/ticker-intelligence.server');
    const result = await syncTickerIntelligence(feed,supabaseAdmin);
    console.log('Ticker summary sync:',JSON.stringify(result));
    return {...result,feedDate:feed.closeDate};
  };
  // Summarising takes longer than the scheduler waits (5 seconds), and an unanswered run is
  // cancelled mid-way, leaving stories claimed but never saved. Answer first, then finish.
  if (continueAfterResponse(run)) return Response.json({accepted:true},{status:202});
  try { return Response.json(await run()); }
  catch { return Response.json({error:'Summaries could not be refreshed. Supplied headline briefs remain available.'},{status:502}); }
}}}});
