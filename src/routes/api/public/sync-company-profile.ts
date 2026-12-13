import { createFileRoute } from '@tanstack/react-router';
import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

const text = z.string().max(20000);
const Profile = z.object({
  ticker: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{1,6}$/),
  company_name: text, about_summary: text, main_activities: text, products_services: text,
  sector_industry: text, headquarters: text, global_markets: text, est_employees: text,
  market_cap: text, pe_ratio: text, eps_value: text, dividend_yield: text, franking_pct: text,
  roe_pct: text, revenue_yoy: text, price_to_book: text, price_to_sales: text, book_to_market: text,
  common_shares: text, risk_tier: text, volatility_note: text, key_risk_factors: text,
  diversification_role: text, news_summary: text, news_sources_text: text,
  asx_announcement_summary: text, announcement_category: text, announcement_date: text,
  is_etf: z.boolean(), is_price_sensitive: z.boolean(),
}).partial().required({ ticker: true }).strip();

function validSecret(given: string | null, expected: string | undefined) {
  if (!given || !expected) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const Route = createFileRoute('/api/public/sync-company-profile')({ server: { handlers: { POST: async ({ request }) => {
  if (!validSecret(request.headers.get('x-sync-secret'), process.env['N8N_SYNC_SECRET']))
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const parsed = Profile.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'Invalid company profile.', issues: parsed.error.issues.map(i => i.path.join('.')) }, { status: 400 });
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const row = { ...parsed.data, updated_at: new Date().toISOString() };
  const { error } = await supabaseAdmin.from('company_profiles').upsert(row as never, { onConflict: 'ticker' });
  if (error) { console.error('company profile upsert failed', error.message); return Response.json({ error: 'Profile could not be saved.' }, { status: 500 }); }
  return Response.json({ success: true, ticker: row.ticker });
} } } });
