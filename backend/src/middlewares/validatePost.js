import * as roomsService from "../services/room.service.js";
import sanitizeHtml from "sanitize-html";

export async function validatePostBody(req, res, next) {

    const room_id = (req.body.room_id || '').trim();
    const text = (req.body.text || '').trim();

    if (!room_id || typeof room_id !== "string") return res.status(400).json({ error: "bad request", detail: "room_id is required and must be a string" });
    if (!text || typeof text !== "string") return res.status(400).json({ error: "bad request", detail: "text is required and must be a string" });
    if (text.length < 1 || text.length > 280) return res.status(400).json({ error: "bad request", detail: "text length should be between 1 and 280" });
    
    // Sanitize input: remove all HTML tags and attributes
    req.body.text = sanitizeHtml(req.body.text, { allowedTags: [], allowedAttributes: {} });

    try {
        const exists = await roomsService.roomExists(room_id);
        if (!exists) return res.status(404).json({ error: "room not found" });

        next();
    } catch (error) {
        console.error("validatePost middleware error", error);
        return res.status(500).json({ error: "internal server error" });
    }
};