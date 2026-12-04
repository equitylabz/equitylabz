CREATE TABLE public.coach_preferences (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 nickname text NOT NULL DEFAULT 'Scout' CHECK (char_length(nickname) BETWEEN 1 AND 24),
 tone text NOT NULL DEFAULT 'encouraging' CHECK (tone IN ('encouraging','curious','concise')),
 goal text NOT NULL DEFAULT 'evidence' CHECK (goal IN ('evidence','diversification','reflection')),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coach_preferences TO authenticated;
GRANT ALL ON public.coach_preferences TO service_role;
ALTER TABLE public.coach_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own coach setup" ON public.coach_preferences FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Create own coach setup" ON public.coach_preferences FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Update own coach setup" ON public.coach_preferences FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Delete own coach setup" ON public.coach_preferences FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);