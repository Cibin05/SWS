let io = null;

// Map of userId -> Set of socket IDs for targeted delivery
const userSockets = new Map();

/**
 * Initialize Socket.IO with the HTTP server.
 * Call this once from server.js after creating the HTTP server.
 * @param {import("http").Server} httpServer
 */
const initSocket = (httpServer) => {
  const { Server } = require("socket.io");

  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 60000,
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Client must emit "join" with their userId to receive targeted events
    socket.on("join", (userId) => {
      if (!userId) return;
      socket.join(`user:${userId}`);

      if (!userSockets.has(userId)) {
        userSockets.set(userId, new Set());
      }
      userSockets.get(userId).add(socket.id);

      console.log(`👤 User ${userId} joined room user:${userId}`);
    });

    socket.on("disconnect", () => {
      // Clean up userSockets map
      for (const [userId, sockets] of userSockets.entries()) {
        sockets.delete(socket.id);
        if (sockets.size === 0) userSockets.delete(userId);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Get the Socket.IO instance (throws if not initialized).
 */
const getIO = () => {
  if (!io) throw new Error("Socket.IO has not been initialized");
  return io;
};

/**
 * Emit an event to a specific user's room.
 * @param {string} userId
 * @param {string} event
 * @param {*} data
 */
const emitToUser = (userId, event, data) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, data);
};

/**
 * Broadcast an event to all connected clients.
 * @param {string} event
 * @param {*} data
 */
const broadcast = (event, data) => {
  if (!io) return;
  io.emit(event, data);
};

module.exports = { initSocket, getIO, emitToUser, broadcast };
