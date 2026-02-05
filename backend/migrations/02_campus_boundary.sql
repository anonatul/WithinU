CREATE TABLE IF NOT EXISTS campus_boundary (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  boundary geometry(POLYGON, 4326) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
