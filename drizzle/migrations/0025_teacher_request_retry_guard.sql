CREATE OR REPLACE FUNCTION public.decide_teacher_request(_request uuid,_approve boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.teacher_access_requests;
BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
SELECT * INTO r FROM public.teacher_access_requests WHERE id=_request FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Request not found'; END IF;
IF r.status<>'pending' AND NOT (r.status='provisioning' AND r.reviewed_at<now()-interval '15 minutes') THEN RETURN false; END IF;
UPDATE public.teacher_access_requests SET status=CASE WHEN _approve THEN 'provisioning' ELSE 'declined' END,reviewed_by=auth.uid(),reviewed_at=now() WHERE id=_request;
RETURN true; END; $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;