import { query } from "../config/db.js";

export async function listRooms() {
    const { rows } = await query("SELECT id, name FROM rooms ORDER BY created_at");
    return rows;
}

export async function roomExists(roomID) {
    const { rows } = await query("SELECT EXISTS (SELECT 1 FROM rooms WHERE id = $1)", [roomID]);
    return rows[0].exists;
}