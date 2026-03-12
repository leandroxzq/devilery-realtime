import { Router } from "express";
import { debugController } from "../controllers/debugController";

export const debugRoutes = Router();

debugRoutes.get("/debug/notifications-delivery", debugController.getNotificationDeliveryStatus);
debugRoutes.post("/debug/notifications-delivery", debugController.setNotificationDeliveryStatus);
