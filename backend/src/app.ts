import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { debugRoutes } from "./routes/debugRoutes";
import { notificationRoutes } from "./routes/notificationRoutes";
import { orderRoutes } from "./routes/orderRoutes";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.frontendUrl
    })
  );
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use("/api", orderRoutes);
  app.use("/api", notificationRoutes);
  app.use("/api", debugRoutes);

  return app;
};
