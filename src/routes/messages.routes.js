import express from "express";
import { validateRoom } from "../middlewares/validateRoom.js";
import { getMessages } from "../controllers/messages.controller.js";

const router = express.Router();

router.get("/", validateRoom, getMessages);

export default router;