ALTER TABLE public.ticker_intelligence_cache ADD COLUMN attempts integer NOT NULL DEFAULT 1;

CREATE OR REPLACE FUNCTION public.claim_ticker_intelligence(p_ticker text, p_fingerprint text, p_intelligence jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE claimed text;
BEGIN
  -- A changed story is claimed afresh. An unchanged story left 'processing' for longer than
  -- any run can last (the worker stops within a minute) is reclaimed once: two attempts in total.
  INSERT INTO public.ticker_intelligence_cache AS c (ticker,fingerprint,intelligence,status,attempts)
  VALUES(p_ticker,p_fingerprint,p_intelligence,'processing',1)
  ON CONFLICT(ticker) DO UPDATE SET fingerprint=EXCLUDED.fingerprint,intelligence=EXCLUDED.intelligence,status='processing',updated_at=now(),
    attempts=CASE WHEN c.fingerprint<>EXCLUDED.fingerprint THEN 1 ELSE c.attempts+1 END
  WHERE c.fingerprint<>EXCLUDED.fingerprint
     OR (c.status='processing' AND c.updated_at < now() - interval '15 minutes' AND c.attempts < 2)
  RETURNING c.ticker INTO claimed;
  IF claimed IS NULL THEN
    -- Both attempts ended without a saved result: keep the headline brief and never resend.
    UPDATE public.ticker_intelligence_cache SET status='fallback',updated_at=now()
    WHERE ticker=p_ticker AND fingerprint=p_fingerprint AND status='processing'
      AND updated_at < now() - interval '15 minutes' AND attempts >= 2;
  END IF;
  RETURN claimed IS NOT NULL;
END; $$;
REVOKE ALL ON FUNCTION public.claim_ticker_intelligence(text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_ticker_intelligence(text,text,jsonb) TO service_role;