DROP POLICY IF EXISTS "Signed in learners read ticker summaries" ON public.ticker_intelligence_cache;
CREATE POLICY "Signed in learners read ticker summaries" ON public.ticker_intelligence_cache
FOR SELECT TO authenticated USING ((SELECT auth.uid()) IS NOT NULL);