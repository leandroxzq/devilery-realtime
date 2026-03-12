import { Router } from "express";
import { notificationController } from "../controllers/notificationController";

export const notificationRoutes = Router();

notificationRoutes.get("/me/notifications", notificationController.getMyNotifications);
notificationRoutes.patch("/me/notifications/:id/read", notificationController.markAsRead);
notificationRoutes.patch("/me/notifications/read-all", notificationController.markAllAsRead);
