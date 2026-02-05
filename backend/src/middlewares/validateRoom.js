import * as roomsService from "../services/room.service.js";

export async function validateRoom(req, res, next) {
    const roomID = req.query.room_id;
    if (!roomID) return res.status(400).json("Bad Request");

    try {
        const exists = await roomsService.roomExists(roomID);
        if (!exists) return res.status(404).json({ error: "room not found" });

        req.query.room_id = roomID;

        return next();
    } catch (error) {
        console.error("validateRoom middleware error", error);
        return res.status(500).json({ error: "internal server error" });
    }
}