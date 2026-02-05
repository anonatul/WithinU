import 'dotenv/config';
import express from "express";
import geoRouter from "./routes/geo.js";
import roomsRouter from "./routes/rooms.routes.js";
import messagesRouter from "./routes/messages.routes.js";
import cors from "cors";
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true
}));


app.get("/", (req, res) => res.send("Hello from WithinU!"));
app.get("/health", (req, res) => res.json({ ok: true, timestamp: new Date().toISOString() }));

app.use("/v1/token", geoRouter);
app.use("/v1/rooms", roomsRouter);
app.use("/v1/messages", messagesRouter);

console.log(`Server listening on port ${PORT}`);
app.listen(PORT);
