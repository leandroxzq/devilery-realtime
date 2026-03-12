import { Notification, Order } from "../types/order";
import { currentUser } from "./currentUser";

const minutesAgo = (minutes: number): string => {
  const date = new Date(Date.now() - minutes * 60_000);
  return date.toISOString();
};

export const buildInitialOrders = (): Order[] => [
  {
    id: "ped-001",
    userId: currentUser.id,
    userName: currentUser.name,
    status: "PREPARANDO",
    history: [{ status: "PREPARANDO", timestamp: minutesAgo(35) }]
  },
  {
    id: "ped-002",
    userId: currentUser.id,
    userName: currentUser.name,
    status: "ENVIADO",
    history: [
      { status: "PREPARANDO", timestamp: minutesAgo(60) },
      { status: "ENVIADO", timestamp: minutesAgo(20) }
    ]
  },
  {
    id: "ped-003",
    userId: currentUser.id,
    userName: currentUser.name,
    status: "ENTREGUE",
    history: [
      { status: "PREPARANDO", timestamp: minutesAgo(90) },
      { status: "ENVIADO", timestamp: minutesAgo(48) },
      { status: "ENTREGUE", timestamp: minutesAgo(10) }
    ]
  },
  {
    id: "ped-004",
    userId: currentUser.id,
    userName: currentUser.name,
    status: "PREPARANDO",
    history: [{ status: "PREPARANDO", timestamp: minutesAgo(8) }]
  }
];

export const buildInitialNotifications = (): Notification[] => [
  {
    id: "notif-001",
    userId: currentUser.id,
    orderId: "ped-002",
    userName: currentUser.name,
    status: "ENVIADO",
    message: "Pedido ped-002 saiu para entrega.",
    timestamp: minutesAgo(20),
    read: true
  },
  {
    id: "notif-002",
    userId: currentUser.id,
    orderId: "ped-003",
    userName: currentUser.name,
    status: "ENTREGUE",
    message: "Pedido ped-003 foi entregue.",
    timestamp: minutesAgo(10),
    read: false
  }
];
