import express from "express";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();
const secretKey = `${process.env.JWT_SECRET}`;

router.post("/anon", (req, res) => {
    const anon_id = uuidv4();
    const token = jwt.sign({ anon_id }, secretKey, { expiresIn: process.env.TOKEN_EXPIRES_IN });
    return res.status(201).json({ anon_token: token });
});

export default router;