import { createFileRoute } from '@tanstack/react-router';
import { timingSafeEqual } from 'node:crypto';

// Fallbacks for NOT NULL columns, used only when a ticker is first created so
// a partial n8n payload never overwrites real stored values with placeholders.
const TEXT_DEFAULTS: Record<string, string> = {
  about_summary: 'Public company profile summary pending daily sync.',
  main_activities: 'ASX-listed equity', sector_industry: 'Australian Equities',
  products_services: '—', global_markets: 'Australia', headquarters: 'Australia', est_employees: '—',
  risk_tier: 'Moderate • Large-Cap',
  volatility_note: 'Historical price movement reflects broader ASX sector conditions.',
  key_risk_factors: 'Subject to general market, sector, and macroeconomic risks.',
  diversification_role: 'Provides exposure to its respective ASX sector.',
  market_cap: '—', pe_ratio: '—', dividend_yield: '—', franking_pct: '—', price_to_book: '—',
  price_to_sales: '—', roe_pct: '—', book_to_market: '—', common_shares: '—', revenue_yoy: '—', eps_value: '—',
  asx_announcement_summary: 'No recent ASX announcement summary available.',
  announcement_category: 'Market Update', announcement_date: 'Recent',
  news_summary: 'No recent market briefing available.', news_sources_text: 'ASX Market Brief',
};
const BOOL_COLUMNS = ['is_etf', 'is_price_sensitive'];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, x-sync-secret',
};
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: CORS });

function validSecret(given: string | null, expected: string | undefined) {
  if (!given || !expected) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function unwrap(body: unknown): unknown {
  let v: unknown = body;
  for (let i = 0; i < 4; i++) {
    if (Array.isArray(v)) { v = v[0]; continue; }
    if (typeof v === 'string') {
      const s = v.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
      try { v = JSON.parse(s); continue; } catch { return null; }
    }
    if (v && typeof v === 'object' && !('ticker' in v)) {
      const o = v as Record<string, unknown>;
      const next = o['output'] ?? o['data'] ?? o['text'];
      if (next !== undefined) { v = next; continue; }
    }
    break;
  }
  return v && typeof v === 'object' ? v : null;
}

const toBool = (v: unknown) => v === true || (typeof v === 'string' && v.trim().toLowerCase() === 'true');

export const Route = createFileRoute('/api/public/sync-company-profile')({
  staticData: { sitemap: false }, server: { handlers: {
  OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
  POST: async ({ request }) => {
    if (!validSecret(request.headers.get('x-sync-secret'), process.env['N8N_SYNC_SECRET']))
      return json({ success: false, error: 'Unauthorized' }, 401);
    const payload = unwrap(await request.json().catch(() => null)) as Record<string, unknown> | null;
    const ticker = payload?.['ticker'] == null ? '' : String(payload['ticker']).trim().toUpperCase();
    if (!/^[A-Z0-9]{1,6}$/.test(ticker)) {
      console.error('company profile sync: missing or invalid ticker');
      return json({ success: false, error: 'Missing or invalid ticker.' }, 400);
    }
    // Whitelist: only known columns, non-empty values, coerced to the column type.
    const provided: Record<string, unknown> = { ticker };
    const name = payload!['company_name'];
    if (name != null && String(name).trim()) provided['company_name'] = String(name).trim().slice(0, 20000);
    for (const col of Object.keys(TEXT_DEFAULTS)) {
      const v = payload![col];
      if (v != null && String(v).trim()) provided[col] = String(v).trim().slice(0, 20000);
    }
    for (const col of BOOL_COLUMNS) if (payload![col] != null) provided[col] = toBool(payload![col]);

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: existing, error: readError } = await supabaseAdmin
      .from('company_profiles').select('ticker').eq('ticker', ticker).maybeSingle();
    if (readError) { console.error('company profile read failed', readError.message); return json({ success: false, error: readError.message }, 400); }
    const row = existing
      ? { ...provided, updated_at: new Date().toISOString() }
      : { company_name: ticker, is_etf: false, is_price_sensitive: false, ...TEXT_DEFAULTS, ...provided, updated_at: new Date().toISOString() };
    const { error } = await supabaseAdmin.from('company_profiles').upsert(row as never, { onConflict: 'ticker' });
    if (error) { console.error('company profile upsert failed', ticker, error.message); return json({ success: false, error: error.message }, 400); }
    return json({ success: true, ticker });
  },
} } });
