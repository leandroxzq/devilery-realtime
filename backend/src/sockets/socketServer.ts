import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { env } from "../config/env";
import { logger } from "../config/logger";

let io: Server | undefined;

export const initSocketServer = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: env.frontendUrl,
      methods: ["GET", "POST", "PATCH"]
    }
  });

  io.on("connection", (socket) => {
    logger.info(`[SOCKET] cliente conectado: ${socket.id}`);

    socket.on("disconnect", (reason) => {
      logger.warn(`[SOCKET] cliente desconectado: ${socket.id} motivo=${reason}`);
    });
  });

  return io;
};

export const getSocketServer = (): Server => {
  if (!io) {
    throw new Error("Socket.IO nao foi inicializado");
  }

  return io;
};
