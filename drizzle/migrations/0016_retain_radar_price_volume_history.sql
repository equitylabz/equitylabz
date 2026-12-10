CREATE TABLE public.radar_market_history (
 ticker text PRIMARY KEY CHECK (ticker ~ '^[A-Z0-9]{1,12}$'),
 bars jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(bars) = 'array' AND jsonb_array_length(bars) <= 84),
 close_date date NOT NULL,
 source text NOT NULL DEFAULT 'Yahoo Finance daily chart' CHECK (source = 'Yahoo Finance daily chart'),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.radar_market_history TO authenticated;
GRANT ALL ON public.radar_market_history TO service_role;
ALTER TABLE public.radar_market_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in learners can read market history" ON public.radar_market_history FOR SELECT TO authenticated USING (true);
CREATE INDEX radar_market_history_close_date_idx ON public.radar_market_history(close_date);
COMMENT ON TABLE public.radar_market_history IS 'Rolling 84-session Yahoo closing prices and matching volumes. Job-written; no student financial data; signed-in read only.';