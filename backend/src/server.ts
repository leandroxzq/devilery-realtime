import { createServer } from "node:http";
import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { natsService } from "./nats/natsService";
import { notificationDeliveryGate } from "./services/notificationDeliveryGate";
import { notificationStore } from "./services/notificationStore";
import { orderStore } from "./services/orderStore";
import { initSocketServer } from "./sockets/socketServer";
import { OrderRealtimePayload } from "./types/order";

const shutdown = async (signal: string, closeAll: () => Promise<void>): Promise<void> => {
  logger.warn(`[APP] sinal ${signal} recebido. Encerrando aplicacao...`);
  await closeAll();
  process.exit(0);
};

const bootstrap = async (): Promise<void> => {
  const app = createApp();
  const httpServer = createServer(app);
  const io = initSocketServer(httpServer);

  const seededOrders = orderStore.resetWithSeed();
  const seededNotifications = notificationStore.resetWithSeed();
  logger.info(`[SEED] pedidos iniciais carregados: ${seededOrders.length}`);
  logger.info(`[SEED] notificacoes iniciais carregadas: ${seededNotifications.length}`);

  await natsService.connectWithRetry();

  await natsService.startConsumer(async (event) => {
    if (!notificationDeliveryGate.isEnabled()) {
      logger.warn(
        `[SIM] entrega de notificacoes indisponivel. Evento mantido no JetStream | pedido=${event.pedidoId}`
      );
      throw new Error("NOTIFICATION_DELIVERY_UNAVAILABLE");
    }

    const updatedOrder = orderStore.applyStatusEvent(event);
    const notification = notificationStore.createFromStatusEvent(event);
    const unreadCount = notificationStore.getUnreadCount();

    const payload: OrderRealtimePayload = {
      order: updatedOrder,
      event,
      notification,
      unreadCount
    };

    io.emit("orders:status-updated", payload);

    logger.info(
      `[SOCKET] notificacao emitida ao frontend | pedido=${updatedOrder.id} status=${updatedOrder.status} unread=${unreadCount}`
    );
  });

  httpServer.listen(env.port, () => {
    logger.info(`[HTTP] servidor ativo em http://localhost:${env.port}`);
  });

  const closeAll = async (): Promise<void> => {
    io.close();
    await natsService.close();
    await new Promise<void>((resolve, reject) => {
      httpServer.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  };

  process.on("SIGINT", () => {
    void shutdown("SIGINT", closeAll);
  });

  process.on("SIGTERM", () => {
    void shutdown("SIGTERM", closeAll);
  });
};

void bootstrap().catch((error) => {
  const message = error instanceof Error ? error.message : "erro desconhecido";
  logger.error(`[APP] erro fatal ao iniciar: ${message}`);
  process.exit(1);
});
