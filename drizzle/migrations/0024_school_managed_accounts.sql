ALTER TABLE public.profiles ADD COLUMN must_change_password boolean NOT NULL DEFAULT false;
CREATE TABLE public.teacher_access_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE, handle text NOT NULL, school_name text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'pending', user_id uuid REFERENCES public.profiles(id), reviewed_by uuid REFERENCES public.profiles(id),
 created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz, setup_status text NOT NULL DEFAULT 'not_sent'
);
CREATE INDEX teacher_requests_status_created ON public.teacher_access_requests(status,created_at DESC,id);
CREATE INDEX teacher_requests_user ON public.teacher_access_requests(user_id);
CREATE INDEX teacher_requests_reviewer ON public.teacher_access_requests(reviewed_by);
GRANT SELECT ON public.teacher_access_requests TO authenticated;
GRANT ALL ON public.teacher_access_requests TO service_role;
ALTER TABLE public.teacher_access_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators read teacher requests" ON public.teacher_access_requests FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()),'admin')));
INSERT INTO public.teacher_access_requests(email,handle,user_id,created_at)
SELECT lower(u.email),p.handle,p.id,p.created_at FROM public.profiles p JOIN auth.users u ON u.id=p.id WHERE p.requested_role='teacher' AND NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=p.id AND r.role='teacher');
CREATE FUNCTION public.school_access_ready() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=(select auth.uid()) AND NOT p.must_change_password) AND EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=(select auth.uid()));
$$;
REVOKE EXECUTE ON FUNCTION public.school_access_ready() FROM public,anon;
GRANT EXECUTE ON FUNCTION public.school_access_ready() TO authenticated,service_role;
CREATE FUNCTION public.assert_school_access() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF coalesce(auth.role(),'') <> 'service_role' AND NOT public.school_access_ready() THEN RAISE EXCEPTION 'Complete account setup before using the classroom'; END IF; END; $$;
REVOKE EXECUTE ON FUNCTION public.assert_school_access() FROM public,anon;
GRANT EXECUTE ON FUNCTION public.assert_school_access() TO authenticated,service_role;
DO $$ DECLARE t text; BEGIN
FOREACH t IN ARRAY ARRAY['classes','classroom_workspaces','company_comparisons','portfolio_daily_closes','portfolio_defenses','portfolio_health_reflections','price_move_explanations','radar_market_history','tower_overrides','tower_starting_floors','watchlist_reasons','weekly_reviews','xp_awards'] LOOP
EXECUTE format('CREATE POLICY "Account setup required" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING ((select public.school_access_ready())) WITH CHECK ((select public.school_access_ready()))',t);
END LOOP; END; $$;
CREATE POLICY "Account setup required for profile edits" ON public.profiles AS RESTRICTIVE FOR UPDATE TO authenticated USING ((select public.school_access_ready())) WITH CHECK ((select public.school_access_ready()));
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_handle text:=left(regexp_replace(coalesce(new.raw_user_meta_data->>'handle',''),'[^A-Za-z0-9_]','','g'),24);
v_role text:=coalesce(new.raw_app_meta_data->>'provisioning_role','pending'); v_class uuid;
BEGIN
IF v_handle='' THEN v_handle:='Learner_'||substr(replace(new.id::text,'-',''),1,6); END IF;
IF v_role='student' THEN v_class:=nullif(new.raw_app_meta_data->>'class_id','')::uuid; END IF;
INSERT INTO public.profiles(id,handle,requested_role,class_id,must_change_password) VALUES(new.id,v_handle,CASE WHEN v_role='student' THEN 'student' ELSE 'teacher' END,v_class,v_role='student');
IF v_role='student' THEN INSERT INTO public.user_roles(user_id,role) VALUES(new.id,'student'); END IF;
RETURN new; END; $$;
CREATE OR REPLACE FUNCTION public.grant_teacher_role(_user_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only an approved admin can approve teacher access'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.teacher_access_requests WHERE user_id=_user_id AND status IN ('provisioning','approved')) THEN RAISE EXCEPTION 'A teacher request must be reviewed first'; END IF;
IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role IN ('student','admin')) THEN RAISE EXCEPTION 'Existing learner or administrator accounts cannot be converted'; END IF;
INSERT INTO public.user_roles(user_id,role) VALUES(_user_id,'teacher') ON CONFLICT(user_id,role) DO NOTHING;
END; $$;
CREATE FUNCTION public.decide_teacher_request(_request uuid,_approve boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.teacher_access_requests;
BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
SELECT * INTO r FROM public.teacher_access_requests WHERE id=_request FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Request not found'; END IF;
IF r.status<>'pending' THEN RETURN false; END IF;
UPDATE public.teacher_access_requests SET status=CASE WHEN _approve THEN 'provisioning' ELSE 'declined' END,reviewed_by=auth.uid(),reviewed_at=now() WHERE id=_request;
RETURN true; END; $$;
REVOKE EXECUTE ON FUNCTION public.decide_teacher_request(uuid,boolean) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.decide_teacher_request(uuid,boolean) TO authenticated,service_role;
DO $$ DECLARE f record; d text; BEGIN
FOR f IN SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=ANY(ARRAY['join_class','claim_xp','save_company_comparison','save_price_move_explanation','save_watchlist_reason','save_weekly_review','submit_portfolio_defense','endorse_portfolio_defense','grant_tower_override','submit_portfolio_health_check','refresh_profile_xp']) LOOP
d:=pg_get_functiondef(f.oid); d:=regexp_replace(d,'\mBEGIN\M','BEGIN PERFORM public.assert_school_access();','i'); EXECUTE d;
END LOOP; END; $$;