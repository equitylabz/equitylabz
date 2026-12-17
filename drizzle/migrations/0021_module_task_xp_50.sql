CREATE OR REPLACE FUNCTION public.claim_xp(_keys text[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_uid uuid := auth.uid(); v_key text; v_amount integer; v_state jsonb; v_today date := (now() AT TIME ZONE 'Australia/Brisbane')::date;
BEGIN
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=v_uid) THEN RAISE EXCEPTION 'No profile'; END IF;
 SELECT state INTO v_state FROM public.classroom_workspaces WHERE user_id = v_uid;
 FOREACH v_key IN ARRAY coalesce(_keys[1:60],ARRAY[]::text[]) LOOP
  v_amount:=NULL;
  IF v_key ~ '^lesson:(10|[1-9])$' THEN v_amount:=100;
  ELSIF v_key ~ '^thesis:(10|[1-9])$' THEN v_amount:=10;
  ELSIF v_key ~ '^balanced:[1-9][0-9]{0,3}$' AND (SELECT count(*) FROM public.xp_awards WHERE user_id=v_uid AND award_key LIKE 'balanced:%')<10 THEN v_amount:=25;
  ELSIF v_key ~ '^activity:v2:(10|[1-9]):(quick|dilemma|thesis)$' THEN v_amount:=50;
  ELSIF v_key = 'order:first' AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(v_state->'orders','[]'::jsonb)) o
    WHERE o->>'status' = 'filled' AND length(btrim(coalesce(o->>'thesis',''))) > 0) THEN v_amount:=20;
  ELSIF v_key ~ '^pulse:\d{4}-\d{2}-\d{2}$'
    AND substring(v_key from 7)::date <= v_today
    AND coalesce(v_state->'pulseDays','[]'::jsonb) ? substring(v_key from 7)
    AND (SELECT count(*) FROM public.xp_awards WHERE user_id=v_uid AND award_key LIKE 'pulse:%')<20 THEN v_amount:=5;
  END IF;
  IF v_amount IS NOT NULL THEN INSERT INTO public.xp_awards(user_id,award_key,amount) VALUES(v_uid,v_key,v_amount) ON CONFLICT DO NOTHING; END IF;
 END LOOP;
 RETURN public.refresh_profile_xp(v_uid);
END;
$function$;