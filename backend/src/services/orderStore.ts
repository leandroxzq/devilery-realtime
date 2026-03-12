import { buildInitialOrders } from "../mocks/seed";
import { Order, OrderStatusEvent, StatusHistoryEntry } from "../types/order";

const cloneOrder = (order: Order): Order => ({
  ...order,
  history: order.history.map((item) => ({ ...item }))
});

const sortHistory = (history: StatusHistoryEntry[]): StatusHistoryEntry[] => {
  return [...history].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
};

class OrderStore {
  private orders = new Map<string, Order>();

  constructor() {
    this.resetWithSeed();
  }

  public resetWithSeed(): Order[] {
    this.orders.clear();

    for (const order of buildInitialOrders()) {
      this.orders.set(order.id, cloneOrder(order));
    }

    return this.getAllOrders();
  }

  public getAllOrders(): Order[] {
    return [...this.orders.values()]
      .map((order) => cloneOrder(order))
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  public getOrderById(orderId: string): Order | undefined {
    const found = this.orders.get(orderId);
    return found ? cloneOrder(found) : undefined;
  }

  public applyStatusEvent(event: OrderStatusEvent): Order {
    const current = this.orders.get(event.pedidoId);
    const historyEntry: StatusHistoryEntry = {
      status: event.status,
      timestamp: event.timestamp
    };

    if (!current) {
      const created: Order = {
        id: event.pedidoId,
        userId: event.usuarioId,
        userName: event.usuarioNome,
        status: event.status,
        history: [historyEntry]
      };

      this.orders.set(created.id, created);
      return cloneOrder(created);
    }

    const updated: Order = {
      ...current,
      status: event.status,
      history: sortHistory([...current.history, historyEntry])
    };

    this.orders.set(updated.id, updated);
    return cloneOrder(updated);
  }
}

export const orderStore = new OrderStore();
