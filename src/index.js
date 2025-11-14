import express from "express";
import dotenv from "dotenv";
import tokenRouter from "./routes/token.js";
import jwt from "jsonwebtoken";
import { Client } from "pg";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// PostgreSQL Database connection
const client = new Client({
    host: process.env.PG_HOST,
    user: process.env.PG_USER,
    port: process.env.PG_PORT,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE
});

async function connectDB() {
    try {
        await client.connect();
        console.log("Connected to PostgreSQL Database");
    } catch (error) {
        console.error("Database connection error", error);
    }
}

app.get("/", (req, res) => {
    res.send("Hello from WithinU!");
});

app.get("/health", (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.use("/v1/token", tokenRouter);

app.get("/v1/rooms", async (req, res) => {
    try {
        const result = await client.query("SELECT id, name FROM rooms ORDER BY created_at");
        if(result.rowCount === 0) return res.status(204).json("No Rooms are there!!");
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error executing error", error);
    }
});

app.get("/v1/messages", async (req, res) => {
    const roomID = req.query.room_id;
    if(!roomID) return res.status(400).json("Bad Request");
    try {
        const result = await client.query("SELECT text, created_at FROM messages WHERE room_id = ($1) LIMIT 10", [roomID]);
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error executing error", error);
    }
});

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`)
});

connectDB();