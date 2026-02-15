import 'dotenv/config';
import cors from "cors";
import morgan from "morgan";
import express from "express";
import pool from './config/db.js';
import redis from './config/redis.js';
import geoRouter from "./routes/geo.js";
import roomsRouter from "./routes/rooms.routes.js";
import messagesRouter from "./routes/messages.routes.js";
import errorHandler from "./middlewares/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(morgan("combined"));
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

app.get("/error-test", (req, res, next) => {
  next(new Error("Test error!"));
});
app.use(errorHandler);

// Graceful Shutdown
const server = app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

async function gracefulShutdown(signal) {
  console.log(`Received ${signal}. Starting shutdown...`);

  server.close(async (err) => {
    if (err) {
      console.error('Error closing HTTP server:', err);
      process.exit(1);
    }
    try {
      await pool.end();
      console.log("PostgreSQL Closed");
      if (redis && typeof redis.quit === 'function') {
        await redis.quit();
        console.log("Redis Closed");
      }
      process.exit(0);
    } catch (error) {
      console.error('Error during shutdown:', error);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
