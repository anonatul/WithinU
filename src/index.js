import express from "express";
import dotenv from "dotenv";
import tokenRouter from "./routes/token.js";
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
        const result = await client.query("SELECT * FROM rooms");
        console.log(result);
        res.status(201).json(result.rows);
    } catch (error) {
        console.error("Error executing error", error);
    } finally {
        await client.end();
    }
});

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`)
});

connectDB();