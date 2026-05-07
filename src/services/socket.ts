import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

// In dev the Vite proxy forwards /socket.io → localhost:5000
// In production point this at your deployed backend URL
const SOCKET_URL =
  typeof window !== "undefined"
    ? window.location.origin   // same origin → Vite proxy handles it
    : "http://localhost:5000";

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      transports: ["websocket", "polling"],
      path: "/socket.io",
    });
  }
  return socket;
};

export const connectSocket = (userId?: string) => {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
    // Join user-specific room so backend can target events to this user
    s.on("connect", () => {
      if (userId) s.emit("join", userId);
    });
  }
  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect();
};
