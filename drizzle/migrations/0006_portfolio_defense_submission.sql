CREATE TABLE public.portfolio_defenses (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
 body text NOT NULL,
 evidence jsonb NOT NULL,
 strategy jsonb NOT NULL,
 submitted_at timestamptz NOT NULL DEFAULT now(),
 endorsed_at timestamptz,
 endorsed_by uuid
);
GRANT SELECT ON public.portfolio_defenses TO authenticated;
GRANT ALL ON public.portfolio_defenses TO service_role;
ALTER TABLE public.portfolio_defenses ENABLE ROW LEVEL SECURITY;
CREATE INDEX portfolio_defenses_class_submitted_idx ON public.portfolio_defenses(class_id, submitted_at DESC);
CREATE POLICY "Students and class teachers read defenses" ON public.portfolio_defenses FOR SELECT TO authenticated USING (
 user_id = (select auth.uid()) OR (class_id IN (SELECT id FROM public.classes WHERE teacher_id = (select auth.uid())) AND (select public.has_role((select auth.uid()), 'teacher')))
);
CREATE FUNCTION public.submit_portfolio_defense(_body text, _evidence jsonb, _strategy jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_words integer; v_row portfolio_defenses; v_total integer;
BEGIN
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
 IF NOT EXISTS (SELECT 1 FROM profiles WHERE id=v_uid) THEN RAISE EXCEPTION 'No profile'; END IF;
 SELECT * INTO v_row FROM portfolio_defenses WHERE user_id=v_uid;
 IF FOUND THEN RETURN to_jsonb(v_row); END IF;
 IF _body IS NULL OR length(_body)>15000 THEN RAISE EXCEPTION 'Write 150–300 words'; END IF;
 v_words := cardinality(regexp_split_to_array(btrim(_body), '\s+'));
 IF v_words<150 OR v_words>300 THEN RAISE EXCEPTION 'Write 150–300 words'; END IF;
 IF _evidence IS NULL OR jsonb_typeof(_evidence)<>'array' THEN RAISE EXCEPTION 'Select 1–3 theses'; END IF;
 IF jsonb_array_length(_evidence)<1 OR jsonb_array_length(_evidence)>3 THEN RAISE EXCEPTION 'Select 1–3 theses'; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_array_elements(_evidence) e WHERE jsonb_typeof(e)<>'object' OR coalesce(length(e->>'text'),0)<20 OR length(e->>'text')>2000 OR coalesce(length(e->>'ticker'),0)<1 OR length(e->>'ticker')>12 OR coalesce(length(e->>'id'),0)<1 OR length(e->>'id')>100) THEN RAISE EXCEPTION 'Invalid thesis evidence'; END IF;
 IF (SELECT count(distinct e->>'id') FROM jsonb_array_elements(_evidence) e)<>jsonb_array_length(_evidence) THEN RAISE EXCEPTION 'Select distinct theses'; END IF;
 IF _strategy IS NULL OR jsonb_typeof(_strategy)<>'object' OR length(_strategy::text)>2000 THEN RAISE EXCEPTION 'Invalid strategy snapshot'; END IF;
 IF jsonb_typeof(_strategy->'corePercent') IS DISTINCT FROM 'number' OR jsonb_typeof(_strategy->'diversification') IS DISTINCT FROM 'number' OR jsonb_typeof(_strategy->'mastery') IS DISTINCT FROM 'number' OR jsonb_typeof(_strategy->'completed') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Invalid strategy snapshot'; END IF;
 IF (_strategy->>'corePercent')::numeric NOT BETWEEN 0 AND 100 OR (_strategy->>'diversification')::numeric NOT BETWEEN 0 AND 100 OR (_strategy->>'mastery')::numeric NOT BETWEEN 0 AND 100 OR (_strategy->>'completed')::numeric NOT BETWEEN 0 AND 10 THEN RAISE EXCEPTION 'Invalid strategy values'; END IF;
 INSERT INTO portfolio_defenses(user_id,class_id,body,evidence,strategy) SELECT v_uid,class_id,btrim(_body),_evidence,_strategy FROM profiles WHERE id=v_uid ON CONFLICT DO NOTHING;
 INSERT INTO xp_awards(user_id,award_key,amount) VALUES(v_uid,'defense:1',150) ON CONFLICT DO NOTHING;
 SELECT coalesce(sum(amount),0) INTO v_total FROM xp_awards WHERE user_id=v_uid;
 UPDATE profiles SET xp=v_total WHERE id=v_uid;
 SELECT * INTO v_row FROM portfolio_defenses WHERE user_id=v_uid;
 RETURN to_jsonb(v_row);
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_portfolio_defense(text,jsonb,jsonb) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.submit_portfolio_defense(text,jsonb,jsonb) TO authenticated,service_role;
CREATE FUNCTION public.endorse_portfolio_defense(_student uuid, _endorsed boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid();
BEGIN
 IF v_uid IS NULL OR NOT public.has_role(v_uid,'teacher') THEN RAISE EXCEPTION 'Approved teacher access required'; END IF;
 UPDATE portfolio_defenses d SET endorsed_at=CASE WHEN _endorsed THEN now() ELSE NULL END, endorsed_by=CASE WHEN _endorsed THEN v_uid ELSE NULL END WHERE d.user_id=_student AND d.class_id IN (SELECT id FROM classes WHERE teacher_id=v_uid);
 IF NOT FOUND THEN RAISE EXCEPTION 'Submission is not in your class'; END IF;
END; $$;
REVOKE EXECUTE ON FUNCTION public.endorse_portfolio_defense(uuid,boolean) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.endorse_portfolio_defense(uuid,boolean) TO authenticated,service_role;