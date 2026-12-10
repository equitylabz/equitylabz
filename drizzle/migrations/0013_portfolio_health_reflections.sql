CREATE TABLE public.portfolio_health_reflections (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 close_date date NOT NULL,
 event jsonb NOT NULL,
 observation text NOT NULL,
 evidence text NOT NULL,
 thesis text NOT NULL,
 response text NOT NULL CHECK(response IN ('unchanged','investigate','consider-order')),
 review_trigger text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,close_date)
);
GRANT SELECT ON public.portfolio_health_reflections TO authenticated;
GRANT ALL ON public.portfolio_health_reflections TO service_role;
ALTER TABLE public.portfolio_health_reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own health checks" ON public.portfolio_health_reflections FOR SELECT TO authenticated USING (user_id=auth.uid());
CREATE OR REPLACE FUNCTION public.submit_portfolio_health_check(_close_date date,_event jsonb,_observation text,_evidence text,_thesis text,_response text,_review_trigger text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_uid uuid:=auth.uid(); v_total integer; v_awarded integer; v_field text; v_code text;
BEGIN
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Sign in to save your health check'; END IF;
 IF _close_date IS NULL OR _close_date>(now() AT TIME ZONE 'Australia/Brisbane')::date OR NOT EXISTS(SELECT 1 FROM public.portfolio_daily_closes WHERE user_id=v_uid AND close_date=_close_date) THEN RAISE EXCEPTION 'This market close has not been recorded for your account yet'; END IF;
 IF _event IS NULL OR jsonb_typeof(_event)<>'object' OR octet_length(_event::text)>6000 OR coalesce(_event->>'source','') NOT IN ('live','cached') OR coalesce(_event->>'closeDate','')<>_close_date::text OR length(coalesce(_event->>'title','')) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'Review an available recorded market event'; END IF;
 v_code:=coalesce(_event->>'code','');
 IF v_code<>'' AND NOT EXISTS(SELECT 1 FROM public.portfolio_daily_closes WHERE user_id=v_uid AND close_date=_close_date AND quotes ? v_code) THEN RAISE EXCEPTION 'This holding has no recorded quote for that close'; END IF;
 FOREACH v_field IN ARRAY ARRAY[_observation,_evidence,_thesis,_review_trigger] LOOP
  IF v_field IS NULL OR length(btrim(v_field)) NOT BETWEEN 20 AND 1500 THEN RAISE EXCEPTION 'Complete each reflection field with 20 to 1500 characters'; END IF;
 END LOOP;
 IF _response IS NULL OR _response NOT IN ('unchanged','investigate','consider-order') THEN RAISE EXCEPTION 'Choose a portfolio response'; END IF;
 INSERT INTO public.portfolio_health_reflections(user_id,close_date,event,observation,evidence,thesis,response,review_trigger)
 VALUES(v_uid,_close_date,_event,btrim(_observation),btrim(_evidence),btrim(_thesis),_response,btrim(_review_trigger)) ON CONFLICT DO NOTHING;
 INSERT INTO public.xp_awards(user_id,award_key,amount) VALUES(v_uid,'health:'||_close_date::text,25) ON CONFLICT DO NOTHING;
 GET DIAGNOSTICS v_awarded=ROW_COUNT;
 SELECT coalesce(sum(amount),0) INTO v_total FROM public.xp_awards WHERE user_id=v_uid;
 UPDATE public.profiles SET xp=v_total WHERE id=v_uid;
 RETURN jsonb_build_object('xp',v_total,'awarded',v_awarded=1);
END; $$;
REVOKE ALL ON FUNCTION public.submit_portfolio_health_check(date,jsonb,text,text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_portfolio_health_check(date,jsonb,text,text,text,text,text) TO authenticated;
