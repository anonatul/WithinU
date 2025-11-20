// at top of file (ESM)
import { performance } from 'perf_hooks';

// constants (tweak via env if you want)
const DEFAULT_LIMIT = 50;
const MAX_MESSAGES = Number(process.env.MAX_MESSAGES) || 200;

// GET /v1/messages
app.get("/v1/messages", async (req, res) => {
  const roomID = (req.query.room_id || '').trim();
  const after = req.query.after?.trim();

  // strict ISO-8601 UTC with optional fractional seconds, MUST end with Z
  const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

  if (!roomID) {
    return res.status(400).json({ error: "bad request", detail: "room_id is required" });
  }

  try {
    // verify room exists
    const existsRes = await client.query("SELECT EXISTS (SELECT 1 FROM rooms WHERE id = $1)", [roomID]);
    const exists = existsRes.rows[0]?.exists;
    if (!exists) return res.status(404).json({ error: "room not found" });

    const startTime = performance.now();

    if (!after) {
      // initial load: return up to MAX_MESSAGES most recent messages in ascending order
      const result = await client.query(
        `SELECT text, created_at FROM (
           SELECT text, created_at
           FROM messages
           WHERE room_id = $1
           ORDER BY created_at DESC
           LIMIT $2
         ) sub
         ORDER BY created_at ASC`,
        [roomID, MAX_MESSAGES]
      );

      const duration = performance.now() - startTime;
      console.log("GET /v1/messages", { room_id: roomID, countReturned: result.rowCount, durationMs: Math.round(duration) });

      return res.status(200).json({ messages: result.rows });
    }

    // polling path: validate strict ISO timestamp (UTC)
    if (!isoRegex.test(after)) {
      return res.status(400).json({ error: "invalid after timestamp", detail: "must be ISO-8601 UTC ending with Z" });
    }

    const afterIso = new Date(after).toISOString(); // canonicalize
    const result = await client.query(
      `SELECT text, created_at
       FROM messages
       WHERE room_id = $1
         AND created_at > $2
       ORDER BY created_at ASC`,
      [roomID, afterIso]
    );

    const duration = performance.now() - startTime;
    console.log("GET /v1/messages", { room_id: roomID, after: afterIso, countReturned: result.rowCount, durationMs: Math.round(duration) });

    return res.status(200).json({ messages: result.rows });
  } catch (err) {
    console.error("GET /v1/messages error:", err);
    return res.status(500).json({ error: "internal server error" });
  }
});
