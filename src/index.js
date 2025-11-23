import 'dotenv/config';
import express from "express";
import tokenRouter from "./routes/token.js";
import roomsRouter from "./routes/rooms.routes.js";
import messagesRouter from "./routes/messages.routes.js";
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => res.send("Hello from WithinU!"));
app.get("/health", (req, res) => res.json({ ok: true, timestamp: new Date().toISOString() }));

app.use("/v1/token", tokenRouter);
app.use("/v1/rooms", roomsRouter);
app.use("/v1/messages", messagesRouter);

app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});