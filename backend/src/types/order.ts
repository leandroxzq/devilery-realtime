export const ORDER_STATUSES = ["PREPARANDO", "ENVIADO", "ENTREGUE"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface CurrentUser {
  id: string;
  name: string;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  status: OrderStatus;
  history: StatusHistoryEntry[];
}

export interface OrderStatusEvent {
  pedidoId: string;
  usuarioId: string;
  usuarioNome: string;
  status: OrderStatus;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  orderId: string;
  userName: string;
  status: OrderStatus;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface OrderRealtimePayload {
  order: Order;
  event: OrderStatusEvent;
  notification: Notification;
  unreadCount: number;
}

export const isOrderStatus = (value: unknown): value is OrderStatus => {
  return ORDER_STATUSES.includes(value as OrderStatus);
};
