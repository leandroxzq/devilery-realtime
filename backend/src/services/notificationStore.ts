import { randomUUID } from "node:crypto";
import { buildInitialNotifications } from "../mocks/seed";
import { Notification, OrderStatus, OrderStatusEvent } from "../types/order";

const cloneNotification = (notification: Notification): Notification => ({
  ...notification
});

const statusMessageMap: Record<OrderStatus, string> = {
  PREPARANDO: "esta sendo preparado.",
  ENVIADO: "saiu para entrega.",
  ENTREGUE: "foi entregue."
};

class NotificationStore {
  private notifications = new Map<string, Notification>();

  constructor() {
    this.resetWithSeed();
  }

  public resetWithSeed(): Notification[] {
    this.notifications.clear();

    for (const notification of buildInitialNotifications()) {
      this.notifications.set(notification.id, cloneNotification(notification));
    }

    return this.getAllNotifications();
  }

  public getAllNotifications(): Notification[] {
    return [...this.notifications.values()]
      .map((notification) => cloneNotification(notification))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public getUnreadCount(): number {
    return this.getAllNotifications().filter((notification) => !notification.read).length;
  }

  public createFromStatusEvent(event: OrderStatusEvent): Notification {
    const notification: Notification = {
      id: randomUUID(),
      userId: event.usuarioId,
      orderId: event.pedidoId,
      userName: event.usuarioNome,
      status: event.status,
      message: `Pedido ${event.pedidoId} ${statusMessageMap[event.status]}`,
      timestamp: event.timestamp,
      read: false
    };

    this.notifications.set(notification.id, notification);
    return cloneNotification(notification);
  }

  public markAsRead(notificationId: string): Notification | undefined {
    const current = this.notifications.get(notificationId);

    if (!current) {
      return undefined;
    }

    if (current.read) {
      return cloneNotification(current);
    }

    const updated = {
      ...current,
      read: true
    };

    this.notifications.set(notificationId, updated);
    return cloneNotification(updated);
  }

  public markAllAsRead(): number {
    let changed = 0;

    for (const [id, notification] of this.notifications.entries()) {
      if (notification.read) {
        continue;
      }

      this.notifications.set(id, {
        ...notification,
        read: true
      });
      changed += 1;
    }

    return changed;
  }
}

export const notificationStore = new NotificationStore();
