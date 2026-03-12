import { io, Socket } from "socket.io-client";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (socket) {
    return socket;
  }

  // Reconexao automatica para manter o dashboard sincronizado.
  socket = io(BACKEND_URL, {
    autoConnect: false,
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10_000
  });

  return socket;
};
