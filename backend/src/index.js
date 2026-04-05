try {
  await import('dotenv/config');
} catch {}

import { createServer } from "http";
import app from './app.js';
import pool from './config/db.js';
import { initSocket } from './config/socket.js';

const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

initSocket(httpServer);

const server = httpServer.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

async function shutdown(signal) {
  console.log(`${signal} received — shutting down`);
  server.close(async () => {
    await pool.end();
    console.log('DB pool closed');
    process.exit(0);
  });
}
