import { Server } from "socket.io";
import { verifyToken } from "../utils/jwt.js";

let io;

export function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CORS_ORIGIN || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true,
        },
    });

    // Authenticate every connection via JWT
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token;
        if (!token) return next(new Error("unauthorized"));

        try {
            const decoded = verifyToken(token);
            if (!decoded.anon_id || !decoded.geo_verified) {
                return next(new Error("unauthorized"));
            }
            socket.anon_id = decoded.anon_id;
            socket.username = decoded.username || null;
            next();
        } catch {
            next(new Error("unauthorized"));
        }
    });

    io.on("connection", (socket) => {
        // Client joins a room
        socket.on("join_room", (roomId) => {
            if (typeof roomId !== "string") return;
            // Leave all previously-joined rooms (except the socket's own room)
            for (const room of socket.rooms) {
                if (room !== socket.id) socket.leave(room);
            }
            socket.join(roomId);
        });

        socket.on("leave_room", (roomId) => {
            if (typeof roomId !== "string") return;
            socket.leave(roomId);
        });
    });

    return io;
}

export function getIO() {
    if (!io) throw new Error("Socket.IO not initialized — call initSocket first");
    return io;
}
