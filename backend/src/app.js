import cors from "cors";
import morgan from "morgan";
import express from "express";
import geoRouter from "./routes/geo.js";
import roomsRouter from "./routes/rooms.routes.js";
import messagesRouter from "./routes/messages.routes.js";
import errorHandler from "./middlewares/errorHandler.js";

const app = express();

app.use(morgan("combined"));
app.use(express.json());
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true,
}));

app.get("/", (req, res) => res.send("Hello from WithinU!"));
app.get("/health", (req, res) => res.json({ ok: true, timestamp: new Date().toISOString() }));

app.use("/v1/token", geoRouter);
app.use("/v1/rooms", roomsRouter);
app.use("/v1/messages", messagesRouter);
app.use(errorHandler);

export default app;
