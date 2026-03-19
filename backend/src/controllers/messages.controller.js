import * as messagesService from "../services/messages.service.js";
import { getIO } from "../config/socket.js";

export async function getMessages(req, res) {
    const { room_id: roomID, after } = req.query;

    try {
        const rows = await messagesService.fetchMessages(roomID, after);
        return res.status(200).json(rows);
    } catch (err) {
        console.error("messages.controller#getMessages error", err);
        return res.status(500).json({ error: "internal server error" });
    }
};

export async function postMessages(req, res) {
    const room_id = req.body.room_id.trim();
    const text = req.body.text.trim();
    const anon_id = req.anon_id;
    const username = req.username;

    if (!anon_id) 
    return res.status(401).json({ error: "unauthorized" });

    if (!username)
    return res.status(403).json({ error: "username required" });

    try {
        const [row] = await messagesService.writeMessage(room_id, anon_id, username, text);

        // Broadcast to all Socket.IO clients in this room
        try {
            getIO().to(room_id).emit("new_message", row);
        } catch { /* socket not ready — fallback to polling */ }

        return res.status(201).json(row);
    } catch (error) {
        console.error("messages.controller#postMessages error", error);
        return res.status(500).json({ error: "internal server error" });
    }
};