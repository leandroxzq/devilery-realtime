import { Router } from "express";
import { orderController } from "../controllers/orderController";

export const orderRoutes = Router();

orderRoutes.get("/me/orders", orderController.getMyOrders);
orderRoutes.post("/me/orders/:id/status", orderController.updateMyOrderStatus);
