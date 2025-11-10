import express from "express";
import dotenv from "dotenv";
import tokenRouter from "./routes/token.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send("Hello from WithinU!");
});

app.get("/health", (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.use("/v1/token", tokenRouter);

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`)
});