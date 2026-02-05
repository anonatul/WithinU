import { query } from "../config/db.js";

const MAX_MESSAGES = process.env.MAX_MESSAGES;

export async function fetchMessages(roomID, after) {
    if (!after) {
        const sql = `
        SELECT id, text, created_at
        FROM (
          SELECT id, text, created_at 
          FROM messages
          WHERE room_id = $1
          ORDER BY created_at DESC
          LIMIT $2
        ) sub
         ORDER BY created_at ASC;
        `;

        const { rows } = await query(sql, [roomID, MAX_MESSAGES]);

        return rows;
    } else {
        const sql = `
        SELECT id, text, created_at 
        FROM messages
        WHERE room_id = $1 AND created_at > $2
        ORDER BY created_at ASC;
        `;

        const { rows } = await query(sql, [roomID, after]);

        return rows;
    }
};

export async function writeMessage(roomID, anonID, text) {
    const sql = `
    INSERT INTO messages (room_id, anon_id, text)
    VALUES ($1, $2, $3)
    RETURNING id, created_at;
    `;

    const { rows } = await query(sql, [roomID, anonID, text]);

    return rows;
}