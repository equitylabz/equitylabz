CREATE TABLE public.portfolio_daily_closes (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 close_date date NOT NULL,
 close_label text NOT NULL,
 equity numeric NOT NULL,
 invested numeric NOT NULL,
 cash numeric NOT NULL,
 day_change numeric NOT NULL,
 day_percent numeric NOT NULL,
 total_profit numeric NOT NULL,
 quotes jsonb NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, close_date)
);
GRANT SELECT ON public.portfolio_daily_closes TO authenticated;
GRANT ALL ON public.portfolio_daily_closes TO service_role;
ALTER TABLE public.portfolio_daily_closes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own portfolio closes" ON public.portfolio_daily_closes FOR SELECT TO authenticated USING (auth.uid() = user_id);