CREATE TABLE public.classroom_workspaces (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  state jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT classroom_workspaces_size CHECK (octet_length(state::text) < 1000000)
);
GRANT SELECT, INSERT, UPDATE ON public.classroom_workspaces TO authenticated;
GRANT ALL ON public.classroom_workspaces TO service_role;
ALTER TABLE public.classroom_workspaces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own workspace" ON public.classroom_workspaces FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Students create own workspace" ON public.classroom_workspaces FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Students update own workspace" ON public.classroom_workspaces FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));