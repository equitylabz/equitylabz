DROP POLICY IF EXISTS "Signed in learners read ticker summaries" ON public.ticker_intelligence_cache;
REVOKE ALL ON public.ticker_intelligence_cache FROM anon, authenticated;
GRANT ALL ON public.ticker_intelligence_cache TO service_role;