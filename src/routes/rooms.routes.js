import express from "express";
import { listRooms } from "../controllers/rooms.controller.js";

const router = express.Router();

router.get("/", listRooms);

export default router;