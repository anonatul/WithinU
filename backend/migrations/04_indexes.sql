-- 04_indexes.sql
-- Adds indexes for performance improvements

-- Index for fast pagination on messages
CREATE INDEX IF NOT EXISTS idx_messages_room_created_at
  ON messages (room_id, created_at DESC);

-- GiST index for spatial queries on campus_boundary
CREATE INDEX IF NOT EXISTS idx_campus_boundary_geom
  ON campus_boundary USING GIST (boundary);
