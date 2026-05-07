require("dotenv").config();

const http = require("http");
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { initSocket } = require("./src/services/socketService");

const PORT = process.env.PORT || 5000;

// ─── Bootstrap ────────────────────────────────────────────────────────────────
const startServer = async () => {
  // 1. Connect to MongoDB Atlas
  await connectDB();

  // 2. Create HTTP server from Express app
  const httpServer = http.createServer(app);

  // 3. Attach Socket.IO to the HTTP server
  const io = initSocket(httpServer);

  // 4. Start listening
  httpServer.listen(PORT, () => {
    console.log(`\n🚀 Server running in ${process.env.NODE_ENV || "development"} mode`);
    console.log(`📡 HTTP  → http://localhost:${PORT}`);
    console.log(`🔌 WS    → ws://localhost:${PORT}`);
    console.log(`❤️  Health → http://localhost:${PORT}/health\n`);
  });

  // ─── Graceful Shutdown ──────────────────────────────────────────────────────
  const shutdown = (signal) => {
    console.log(`\n${signal} received — shutting down gracefully...`);
    httpServer.close(() => {
      console.log("✅ HTTP server closed");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Unhandled promise rejections
  process.on("unhandledRejection", (reason) => {
    console.error("❌ Unhandled Rejection:", reason);
    httpServer.close(() => process.exit(1));
  });
};

startServer();
