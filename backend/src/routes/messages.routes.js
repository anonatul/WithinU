import express from "express";
import { validateRoom } from "../middlewares/validateRoom.js";
import { getMessages, postMessages } from "../controllers/messages.controller.js";
import { authenticateToken } from "../middlewares/authenticateToken.js";
import { validatePostBody } from "../middlewares/validatePost.js";
import { rateLimitMessages } from "../middlewares/rateLimitMessagesRedis.js";
import { requireGeo } from "../middlewares/requireGeo.js";

const router = express.Router();

router.get("/", authenticateToken, validateRoom, getMessages);
router.post("/", authenticateToken, requireGeo, rateLimitMessages, validatePostBody, postMessages);

export default router;