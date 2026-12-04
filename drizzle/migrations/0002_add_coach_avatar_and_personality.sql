ALTER TABLE public.coach_preferences
  ADD COLUMN avatar text NOT NULL DEFAULT 'ava',
  ADD COLUMN personality text NOT NULL DEFAULT 'encourager';

ALTER TABLE public.coach_preferences
  ADD CONSTRAINT coach_preferences_avatar_check CHECK (avatar IN ('ava', 'mia', 'noah', 'leo', 'ari', 'sam')),
  ADD CONSTRAINT coach_preferences_personality_check CHECK (personality IN ('encourager', 'challenger', 'analyst'));