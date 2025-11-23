import * as messagesService from "../services/messages.service.js";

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
}