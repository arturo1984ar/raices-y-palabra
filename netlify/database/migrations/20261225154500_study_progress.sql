CREATE TABLE IF NOT EXISTS study_progress (
  user_id text PRIMARY KEY CHECK (length(user_id) BETWEEN 1 AND 200),
  revision integer NOT NULL CHECK (revision > 0),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
