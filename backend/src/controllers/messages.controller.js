import * as messagesService from "../services/messages.service.js";
import * as roomsService from "../services/room.service.js";

export async function getMessages(req, res) {
    const { room_id: roomID } = req.query;
    const { after } = req.query;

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

    if (!req.anon_id) 
    return res.status(401).json({ error: "unauthorized" });

    try {
        const [row] = await messagesService.writeMessage(room_id, anon_id, text);
        return res.status(201).json(row);
    } catch (error) {
        console.error("messages.controller#getMessages error", error);
        return res.status(500).json({ error: "internal server error" });
    }
};