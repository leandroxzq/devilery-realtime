import { Request, Response } from "express";
import { currentUser } from "../mocks/currentUser";
import { logger } from "../config/logger";
import { natsService } from "../nats/natsService";
import { orderStore } from "../services/orderStore";
import { isOrderStatus, OrderStatusEvent } from "../types/order";

class OrderController {
  public getMyOrders = (_req: Request, res: Response): void => {
    const orders = orderStore.getAllOrders();
    res.status(200).json({ user: currentUser, orders });
  };

  public updateMyOrderStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const orderId = req.params.id;
      const { status } = req.body as { status?: unknown };

      if (!isOrderStatus(status)) {
        res.status(400).json({
          message: "Status invalido. Use PREPARANDO, ENVIADO ou ENTREGUE."
        });
        return;
      }

      const order = orderStore.getOrderById(orderId);

      if (!order) {
        res.status(404).json({ message: "Pedido nao encontrado." });
        return;
      }

      const event: OrderStatusEvent = {
        pedidoId: order.id,
        usuarioId: order.userId,
        usuarioNome: order.userName,
        status,
        timestamp: new Date().toISOString()
      };

      await natsService.publishStatusEvent(event);

      res.status(202).json({
        message: "Evento de status publicado com sucesso.",
        event
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "erro desconhecido";
      logger.error(`[HTTP] erro ao publicar status: ${message}`);
      res.status(500).json({ message: "Erro interno ao atualizar status." });
    }
  };
}

export const orderController = new OrderController();
