import express from "express";
import dotenv from "dotenv";
import tokenRouter from "./routes/token.js";
import jwt from "jsonwebtoken";
import { performance } from 'perf_hooks';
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
        if (result.rowCount === 0) return res.status(204).json("No Rooms are there!!");
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error executing error", error);
    }
});

// app.get("/v1/messages", async (req, res) => {
//     const roomID = (req.query.room_id || '').trim();
//     const after = req.query.after?.trim();
//     const date = new Date(after);

//     const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

//     if (!roomID) return res.status(400).json({ error: "bad request", detail: "room_id is required" });
//     try {

//         const exists = (await client.query("SELECT EXISTS (SELECT 1 FROM rooms WHERE id = ($1))", [roomID])).rows[0].exists;
//         if (!exists) return res.status(404).json({ error: "room not found" });

//         const startTime = performance.now(); // Record the start time

//         if (!after) {
//             const result = await client.query("SELECT text, created_at FROM ( SELECT text, created_at FROM messages WHERE room_id = $1 ORDER BY created_at DESC LIMIT 200) sub ORDER BY created_at ASC; ", [roomID]);
//             const endTime = performance.now(); // Record the end time
//             const duration = endTime - startTime; // Calculate the duration in milliseconds
//             console.log("GET /v1/messages", {
//                 room_id: roomID,
//                 countReturned: result.rowCount,
//                 durationMs: duration
//             });

//             return res.status(200).json({ messages: result.rows });

//         } else {
//             if (!isoRegex.test(after)) return res.status(400).json({ error: 'invalid after timestamp' });
//             const result = await client.query("SELECT text, created_at FROM messages WHERE room_id = $1 AND created_at > $2 ORDER BY created_at ASC;", [roomID, date.toISOString()]);
//             const endTime = performance.now(); // Record the end time
//             const duration = endTime - startTime; // Calculate the duration in milliseconds
//             console.log("GET /v1/messages", {
//                 room_id: roomID,
//                 after,
//                 countReturned: result.rowCount,
//                 durationMs: duration
//             });

//             return res.status(200).json({ messages: result.rows });

//         }

//     } catch (error) {
//         res.status(500).json({ error: 'internal server error' });
//         console.error("Error executing error", error);
//     }
// });

const DEFAULT_LIMIT = 50;
const MAX_MESSAGES = Number(process.env.MAX_MESSAGES) || 200;

app.get("/v1/messages", async (req, res) => {
    const roomID = (req.query.room_id || '').trim();
    const after = req.query.after?.trim();

    const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

    if(!roomID) {
        return res.status(400).json({ error: "bad request", detail: "room_id is required" });
    }

    try {
        const existsRes = await client.query("SELECT EXISTS (SELECT 1 FROM rooms WHERE id = $1)", [roomID]);
        const exists = existsRes.rows[0]?.exists;
        if(!exists) return res.status(404).json({ error: "room not found" });

        const startTime = performance.now();

        if(!after) {
            const result = await client.query(
                `SELECT text, created_at FROM (
                  SELECT text, created_at
                  FROM messages
                  WHERE room_id = $1
                  ORDER BY created_at DESC
                  LIMIT $2
                ) sub
                ORDER BY created_at ASC`,
                [roomID, MAX_MESSAGES]
            );

            const duration = performance.now() - startTime;
            console.log("GET /v1/messages", { room_id: roomID, countReturned: result.rowCount, durationMs: Math.round(duration) }); 
            
            return res.status(200).json({ messages: result.rows });
        }
        
        
        if(!isoRegex.test(after)) {
            return res.status(400).json({ error: "invalid after timestamp", detail: "must be ISO-8601 ending with Z" });
        }
        
        const afterIso = new Date(after).toISOString();
        const result = await client.query(
            `SELECT text, created_at
            FROM messages
            WHERE room_id = $1
            AND created_at > $2
            ORDER BY created_at ASC`,
            [roomID, afterIso]
        );
        
        const duration = performance.now() - startTime;
        console.log("GET /v1/messages", { room_id: roomID, after: afterIso, countReturned: result.rowCount, durationMs: Math.round(duration) });
        
        return res.status(200).json({ messages: result.rows });
    } catch (error) {
        console.log("GET /v1/messages error:", error);
        return res.status(500).json({ error: "internal server error" });
    }
});

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});

connectDB();