-- Unique usernames claimed per session
CREATE TABLE IF NOT EXISTS usernames (
  anon_id  UUID PRIMARY KEY,
  username VARCHAR(20) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Store the username on every message so we never need a JOIN
ALTER TABLE messages ADD COLUMN IF NOT EXISTS username VARCHAR(20);
