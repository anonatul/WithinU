import express from "express";
import { validateRoom } from "../middlewares/validateRoom.js";
import { getMessages, postMessages } from "../controllers/messages.controller.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";

const router = express.Router();

router.get("/", validateRoom, getMessages);
router.post("/", authenticateToken, postMessages);

export default router;