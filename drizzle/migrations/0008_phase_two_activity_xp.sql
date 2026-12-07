CREATE OR REPLACE FUNCTION public.claim_xp(_keys text[]) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $function$
DECLARE v_uid uuid := auth.uid(); v_key text; v_amount integer; v_total integer;
BEGIN
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_uid) THEN RAISE EXCEPTION 'No profile'; END IF;
 FOREACH v_key IN ARRAY coalesce(_keys[1:50],ARRAY[]::text[]) LOOP
  v_amount:=NULL;
  IF v_key ~ '^lesson:(10|[1-9])$' THEN v_amount:=100;
  ELSIF v_key ~ '^thesis:(10|[1-9])$' THEN v_amount:=10;
  ELSIF v_key ~ '^balanced:[1-9][0-9]{0,3}$' AND (SELECT count(*) FROM public.xp_awards WHERE user_id=v_uid AND award_key LIKE 'balanced:%')<10 THEN v_amount:=25;
  ELSIF v_key ~ '^activity:v2:[1-7]:(quick|dilemma|thesis)$' THEN v_amount:=25;
  END IF;
  IF v_amount IS NOT NULL THEN INSERT INTO public.xp_awards(user_id,award_key,amount) VALUES(v_uid,v_key,v_amount) ON CONFLICT DO NOTHING; END IF;
 END LOOP;
 SELECT coalesce(sum(amount),0) INTO v_total FROM public.xp_awards WHERE user_id=v_uid;
 UPDATE public.profiles SET xp=v_total WHERE id=v_uid;
 RETURN v_total;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.claim_xp(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_xp(text[]) TO authenticated,service_role;
COMMENT ON FUNCTION public.claim_xp(text[]) IS 'Fixed once-only rewards. Stable lesson ids 1–7 support complete Phase 1 and Phase 2 activities; all old awards preserved.';