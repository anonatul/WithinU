import * as roomsServices from "../services/room.service.js";

export async function listRooms(req, res) {
    try {
        const rows = await roomsServices.listRooms();
        if (!rows || rows.length === 0) return res.status(204).json("No Rooms are there!!");
        res.status(200).json(rows);
    } catch (error) {
        console.error("rooms.controller#listRooms error", error);
        return res.status(500).json({ error: "internal server error" });
    }
}