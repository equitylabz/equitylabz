
CREATE TABLE public.watchlist_reasons (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ticker text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, ticker)
);
CREATE TABLE public.company_comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ticker_a text NOT NULL,
  ticker_b text NOT NULL,
  comparison text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX company_comparisons_user_idx ON public.company_comparisons (user_id, created_at DESC);
CREATE TABLE public.price_move_explanations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ticker text NOT NULL,
  scope text NOT NULL CHECK (scope IN ('company','sector','market')),
  explanation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX price_move_explanations_user_idx ON public.price_move_explanations (user_id, created_at DESC);
CREATE TABLE public.weekly_reviews (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  review text NOT NULL,
  thesis_update text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, week_start)
);
CREATE TABLE public.tower_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('gate','radar','competition')),
  student_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_id uuid REFERENCES public.classes(id) ON DELETE CASCADE,
  gate_key text,
  reach text NOT NULL DEFAULT 'class' CHECK (reach IN ('class','school','state')),
  reason text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((student_id IS NULL) <> (class_id IS NULL)),
  CHECK ((kind = 'gate') = (gate_key IS NOT NULL))
);
CREATE INDEX tower_overrides_student_idx ON public.tower_overrides (student_id);
CREATE INDEX tower_overrides_class_idx ON public.tower_overrides (class_id);
CREATE INDEX tower_overrides_creator_idx ON public.tower_overrides (created_by);
CREATE TABLE public.tower_starting_floors (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  floor integer NOT NULL CHECK (floor BETWEEN 1 AND 7),
  radar_kept boolean NOT NULL DEFAULT true,
  old_level text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.watchlist_reasons, public.company_comparisons, public.price_move_explanations, public.weekly_reviews, public.tower_overrides, public.tower_starting_floors TO authenticated;
GRANT ALL ON public.watchlist_reasons, public.company_comparisons, public.price_move_explanations, public.weekly_reviews, public.tower_overrides, public.tower_starting_floors TO service_role;
ALTER TABLE public.watchlist_reasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_move_explanations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tower_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tower_starting_floors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students and class teachers read reasons" ON public.watchlist_reasons FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR user_id IN (SELECT p.id FROM public.profiles p JOIN public.classes c ON c.id = p.class_id WHERE c.teacher_id = (SELECT auth.uid())));
CREATE POLICY "Students and class teachers read comparisons" ON public.company_comparisons FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR user_id IN (SELECT p.id FROM public.profiles p JOIN public.classes c ON c.id = p.class_id WHERE c.teacher_id = (SELECT auth.uid())));
CREATE POLICY "Students and class teachers read explanations" ON public.price_move_explanations FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR user_id IN (SELECT p.id FROM public.profiles p JOIN public.classes c ON c.id = p.class_id WHERE c.teacher_id = (SELECT auth.uid())));
CREATE POLICY "Students and class teachers read weekly reviews" ON public.weekly_reviews FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR user_id IN (SELECT p.id FROM public.profiles p JOIN public.classes c ON c.id = p.class_id WHERE c.teacher_id = (SELECT auth.uid())));
CREATE POLICY "Students, their class and creators read overrides" ON public.tower_overrides FOR SELECT TO authenticated USING (created_by = (SELECT auth.uid()) OR student_id = (SELECT auth.uid()) OR class_id = (SELECT public.my_class_id()));
CREATE POLICY "Students and class teachers read starting floors" ON public.tower_starting_floors FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR user_id IN (SELECT p.id FROM public.profiles p JOIN public.classes c ON c.id = p.class_id WHERE c.teacher_id = (SELECT auth.uid())));

-- One-time grandfathering at launch from the old XP ladder.
INSERT INTO public.tower_starting_floors (user_id, floor, radar_kept, old_level)
SELECT id,
  CASE WHEN xp >= 1000 THEN 6 WHEN xp >= 600 THEN 5 WHEN xp >= 250 THEN 4 ELSE 1 END,
  true,
  CASE WHEN xp >= 1000 THEN 'Scholar' WHEN xp >= 600 THEN 'Portfolio Strategist' WHEN xp >= 250 THEN 'Analyst' ELSE 'Foundation' END
FROM public.profiles
ON CONFLICT DO NOTHING;

-- Health-check XP at most once per week.
CREATE OR REPLACE FUNCTION public.xp_health_weekly_cap() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.award_key LIKE 'health:%' AND EXISTS (
    SELECT 1 FROM public.xp_awards a WHERE a.user_id = NEW.user_id AND a.award_key LIKE 'health:%'
      AND date_trunc('week', substring(a.award_key from 8)::date) = date_trunc('week', substring(NEW.award_key from 8)::date)
  ) THEN RETURN NULL; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER xp_health_weekly_cap BEFORE INSERT ON public.xp_awards FOR EACH ROW EXECUTE FUNCTION public.xp_health_weekly_cap();

CREATE OR REPLACE FUNCTION public.refresh_profile_xp(_uid uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_total integer;
BEGIN
  SELECT coalesce(sum(amount),0) INTO v_total FROM public.xp_awards WHERE user_id = _uid;
  UPDATE public.profiles SET xp = v_total WHERE id = _uid;
  RETURN v_total;
END $$;
REVOKE EXECUTE ON FUNCTION public.refresh_profile_xp(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.claim_xp(_keys text[])
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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
  ELSIF v_key ~ '^activity:v2:(10|[1-9]):(quick|dilemma|thesis)$' THEN v_amount:=25;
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

CREATE OR REPLACE FUNCTION public.tower_text_ok(_t text, _min integer) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT length(btrim(coalesce(_t,''))) >= _min AND btrim(_t) LIKE '% %' AND length(_t) <= 2000
$$;

CREATE OR REPLACE FUNCTION public.save_watchlist_reason(_ticker text, _reason text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_t text := upper(btrim(_ticker));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF NOT public.tower_text_ok(_reason, 15) THEN RAISE EXCEPTION 'Write a reason of at least a few words'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.classroom_workspaces WHERE user_id = v_uid AND coalesce(state->'watchlist','[]'::jsonb) ? v_t) THEN RAISE EXCEPTION 'Add the company to your Watchlist first'; END IF;
  INSERT INTO public.watchlist_reasons (user_id, ticker, reason) VALUES (v_uid, v_t, btrim(_reason))
  ON CONFLICT (user_id, ticker) DO UPDATE SET reason = EXCLUDED.reason, updated_at = now();
  IF (SELECT count(*) FROM public.xp_awards WHERE user_id = v_uid AND award_key LIKE 'reason:%') < 5 THEN
    INSERT INTO public.xp_awards(user_id, award_key, amount) VALUES (v_uid, 'reason:' || v_t, 10) ON CONFLICT DO NOTHING;
  END IF;
  RETURN public.refresh_profile_xp(v_uid);
END $$;

CREATE OR REPLACE FUNCTION public.save_company_comparison(_a text, _b text, _comparison text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_a text := upper(btrim(_a)); v_b text := upper(btrim(_b)); v_w jsonb;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF v_a = v_b THEN RAISE EXCEPTION 'Pick two different companies'; END IF;
  IF NOT public.tower_text_ok(_comparison, 30) THEN RAISE EXCEPTION 'Write a comparison of at least a sentence'; END IF;
  SELECT coalesce(state->'watchlist','[]'::jsonb) INTO v_w FROM public.classroom_workspaces WHERE user_id = v_uid;
  IF v_w IS NULL OR NOT (v_w ? v_a AND v_w ? v_b) THEN RAISE EXCEPTION 'Both companies must be on your Watchlist'; END IF;
  INSERT INTO public.company_comparisons (user_id, ticker_a, ticker_b, comparison) VALUES (v_uid, v_a, v_b, btrim(_comparison));
  RETURN public.refresh_profile_xp(v_uid);
END $$;

CREATE OR REPLACE FUNCTION public.save_price_move_explanation(_ticker text, _scope text, _explanation text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_n integer;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF _scope NOT IN ('company','sector','market') THEN RAISE EXCEPTION 'Choose company, sector or market'; END IF;
  IF NOT public.tower_text_ok(_explanation, 40) THEN RAISE EXCEPTION 'Explain the move in at least a sentence'; END IF;
  INSERT INTO public.price_move_explanations (user_id, ticker, scope, explanation) VALUES (v_uid, upper(btrim(_ticker)), _scope, btrim(_explanation));
  SELECT count(*) INTO v_n FROM public.xp_awards WHERE user_id = v_uid AND award_key LIKE 'move:%';
  IF v_n < 4 THEN INSERT INTO public.xp_awards(user_id, award_key, amount) VALUES (v_uid, 'move:' || (v_n + 1), 25) ON CONFLICT DO NOTHING; END IF;
  RETURN public.refresh_profile_xp(v_uid);
END $$;

CREATE OR REPLACE FUNCTION public.save_weekly_review(_review text, _thesis_update text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_week date := date_trunc('week', (now() AT TIME ZONE 'Australia/Brisbane'))::date;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF NOT public.tower_text_ok(_review, 40) OR NOT public.tower_text_ok(_thesis_update, 20) THEN RAISE EXCEPTION 'Write a review and a thesis update'; END IF;
  INSERT INTO public.weekly_reviews (user_id, week_start, review, thesis_update) VALUES (v_uid, v_week, btrim(_review), btrim(_thesis_update))
  ON CONFLICT (user_id, week_start) DO UPDATE SET review = EXCLUDED.review, thesis_update = EXCLUDED.thesis_update;
  IF (SELECT count(*) FROM public.xp_awards WHERE user_id = v_uid AND award_key LIKE 'review:%') < 8 THEN
    INSERT INTO public.xp_awards(user_id, award_key, amount) VALUES (v_uid, 'review:' || v_week, 25) ON CONFLICT DO NOTHING;
  END IF;
  RETURN public.refresh_profile_xp(v_uid);
END $$;

CREATE OR REPLACE FUNCTION public.grant_tower_override(_kind text, _student uuid, _class uuid, _gate text, _reach text, _reason text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); v_id uuid;
BEGIN
  IF v_uid IS NULL OR NOT public.has_role(v_uid, 'teacher') THEN RAISE EXCEPTION 'Only approved teachers can override'; END IF;
  IF (_student IS NULL) = (_class IS NULL) THEN RAISE EXCEPTION 'Choose one student or one class'; END IF;
  IF _class IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.classes WHERE id = _class AND teacher_id = v_uid) THEN RAISE EXCEPTION 'Not your class'; END IF;
  IF _student IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.profiles p JOIN public.classes c ON c.id = p.class_id WHERE p.id = _student AND c.teacher_id = v_uid) THEN RAISE EXCEPTION 'Not a student in your class'; END IF;
  IF _kind = 'gate' AND (_gate IS NULL OR _gate !~ '^[a-z0-9-]{2,40}$') THEN RAISE EXCEPTION 'Name the gate'; END IF;
  IF NOT public.tower_text_ok(_reason, 10) THEN RAISE EXCEPTION 'Give a reason'; END IF;
  INSERT INTO public.tower_overrides (kind, student_id, class_id, gate_key, reach, reason, created_by)
  VALUES (_kind, _student, _class, CASE WHEN _kind = 'gate' THEN _gate END, CASE WHEN _kind = 'competition' THEN coalesce(_reach,'class') ELSE 'class' END, btrim(_reason), v_uid)
  RETURNING id INTO v_id;
  RETURN v_id;
END $$;

REVOKE EXECUTE ON FUNCTION public.save_watchlist_reason(text,text), public.save_company_comparison(text,text,text), public.save_price_move_explanation(text,text,text), public.save_weekly_review(text,text), public.grant_tower_override(text,uuid,uuid,text,text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.save_watchlist_reason(text,text), public.save_company_comparison(text,text,text), public.save_price_move_explanation(text,text,text), public.save_weekly_review(text,text), public.grant_tower_override(text,uuid,uuid,text,text,text) TO authenticated;
