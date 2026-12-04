CREATE TABLE public.xp_awards (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  award_key text NOT NULL,
  amount integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, award_key)
);
GRANT SELECT ON public.xp_awards TO authenticated;
GRANT ALL ON public.xp_awards TO service_role;
ALTER TABLE public.xp_awards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own XP awards" ON public.xp_awards FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.claim_xp(_keys text[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_key text;
  v_amount integer;
  v_total integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_uid) THEN RAISE EXCEPTION 'No profile'; END IF;
  FOREACH v_key IN ARRAY coalesce(_keys[1:50], ARRAY[]::text[]) LOOP
    v_amount := NULL;
    IF v_key ~ '^lesson:(10|[1-9])$' THEN
      v_amount := 100;
    ELSIF v_key ~ '^thesis:(10|[1-9])$' THEN
      v_amount := 20;
    ELSIF v_key ~ '^balanced:[1-9][0-9]{0,3}$'
      AND (SELECT count(*) FROM xp_awards WHERE user_id = v_uid AND award_key LIKE 'balanced:%') < 10 THEN
      v_amount := 50;
    END IF;
    IF v_amount IS NOT NULL THEN
      INSERT INTO xp_awards (user_id, award_key, amount) VALUES (v_uid, v_key, v_amount)
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;
  SELECT coalesce(sum(amount), 0) INTO v_total FROM xp_awards WHERE user_id = v_uid;
  UPDATE profiles SET xp = v_total WHERE id = v_uid;
  RETURN v_total;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_xp(text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_xp(text[]) TO authenticated, service_role;