import express from "express";
import { listRooms } from "../controllers/rooms.controller.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";

const router = express.Router();

router.get("/", authenticateToken, listRooms);

export default router;