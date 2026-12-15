CREATE OR REPLACE FUNCTION public.save_watchlist_reason(_ticker text, _reason text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_uid uuid := auth.uid(); v_t text := upper(btrim(_ticker));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF NOT public.tower_text_ok(_reason, 8) THEN RAISE EXCEPTION 'Write a reason of at least a few words'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.classroom_workspaces WHERE user_id = v_uid AND coalesce(state->'watchlist','[]'::jsonb) ? v_t) THEN RAISE EXCEPTION 'Add the company to your Watchlist first'; END IF;
  INSERT INTO public.watchlist_reasons (user_id, ticker, reason) VALUES (v_uid, v_t, btrim(_reason))
  ON CONFLICT (user_id, ticker) DO UPDATE SET reason = EXCLUDED.reason, updated_at = now();
  IF (SELECT count(*) FROM public.xp_awards WHERE user_id = v_uid AND award_key LIKE 'reason:%') < 5 THEN
    INSERT INTO public.xp_awards(user_id, award_key, amount) VALUES (v_uid, 'reason:' || v_t, 10) ON CONFLICT DO NOTHING;
  END IF;
  RETURN public.refresh_profile_xp(v_uid);
END $function$;

REVOKE EXECUTE ON FUNCTION public.save_watchlist_reason(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_watchlist_reason(text, text) TO authenticated, service_role;