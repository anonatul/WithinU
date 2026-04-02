import express from "express";
import { validateRoom } from "../middlewares/validateRoom.js";
import { getMessages, postMessages } from "../controllers/messages.controller.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";
import { requireUsername } from "../middlewares/requireUsername.js";
import { validatePostBody } from "../middlewares/validatePost.js";
import { rateLimitMessages } from "../middlewares/rateLimitMessages.js";

const router = express.Router();

router.get("/", authenticateToken, requireUsername, validateRoom, getMessages);
router.post("/", authenticateToken, requireUsername, rateLimitMessages, validatePostBody, postMessages);

export default router;