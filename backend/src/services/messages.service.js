import { query } from "../config/db.js";

const MAX_MESSAGES = process.env.MAX_MESSAGES || 50;

export async function fetchMessages(roomID, after) {
    if (after) {
        // New messages since the given timestamp (for polling fallback)
        const sql = `
        SELECT id, anon_id, username, text, created_at
        FROM messages
        WHERE room_id = $1 AND created_at > $2
        ORDER BY created_at ASC;
        `;
        const { rows } = await query(sql, [roomID, after]);
        return rows;
    }

    // Initial load — latest N messages
    const sql = `
    SELECT id, anon_id, username, text, created_at
    FROM (
      SELECT id, anon_id, username, text, created_at
      FROM messages
      WHERE room_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    ) sub
    ORDER BY created_at ASC;
    `;
    const { rows } = await query(sql, [roomID, MAX_MESSAGES]);
    return rows;
}

export async function writeMessage(roomID, anonID, username, text) {
    const sql = `
    INSERT INTO messages (room_id, anon_id, username, text)
    VALUES ($1, $2, $3, $4)
    RETURNING id, anon_id, username, text, created_at;
    `;

    const { rows } = await query(sql, [roomID, anonID, username, text]);

    return rows;
}