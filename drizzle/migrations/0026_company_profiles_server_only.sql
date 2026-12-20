DROP POLICY IF EXISTS "Allow public read access to company_profiles" ON public.company_profiles;
REVOKE ALL ON public.company_profiles FROM anon, authenticated;
COMMENT ON TABLE public.company_profiles IS 'Company and ETF reference content. No browser access rule: read one ticker at a time through the app server (readCompanyProfile).';