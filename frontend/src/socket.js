import socketIO from "socket.io-client";

// Real-time chat server (the socket/ folder). Set VITE_SOCKET_URL, e.g.
// http://localhost:4000 locally. Without it chat still works: messages are
// saved and loaded through the API, they just don't arrive live.
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;

let socket = null;

// Connects on first use instead of on every page load.
export const getSocket = () => {
  if (!SOCKET_URL) return null;
  if (!socket) {
    socket = socketIO(SOCKET_URL, { transports: ["websocket"] });
  }
  return socket;
};
