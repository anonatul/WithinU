import express from "express";
import { listRooms } from "../controllers/rooms.controller.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";
import { requireUsername } from "../middlewares/requireUsername.js";

const router = express.Router();

router.get("/", authenticateToken, requireUsername, listRooms);

export default router;