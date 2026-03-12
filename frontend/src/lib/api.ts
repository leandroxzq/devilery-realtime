import { CurrentUser, NotificationItem, Order, OrderStatus } from "@/types/order";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

const parseError = async (response: Response): Promise<string> => {
  try {
    const payload = (await response.json()) as { message?: string };
    return payload.message ?? `Erro HTTP ${response.status}`;
  } catch {
    return `Erro HTTP ${response.status}`;
  }
};

export const fetchMyOrders = async (): Promise<{ user: CurrentUser; orders: Order[] }> => {
  const response = await fetch(`${BACKEND_URL}/api/me/orders`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { user: CurrentUser; orders: Order[] };
};

export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus
): Promise<void> => {
  const response = await fetch(`${BACKEND_URL}/api/me/orders/${orderId}/status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ status })
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
};

export const fetchMyNotifications = async (): Promise<{
  user: CurrentUser;
  notifications: NotificationItem[];
  unreadCount: number;
}> => {
  const response = await fetch(`${BACKEND_URL}/api/me/notifications`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as {
    user: CurrentUser;
    notifications: NotificationItem[];
    unreadCount: number;
  };
};

export const markNotificationAsRead = async (
  notificationId: string
): Promise<{ notification: NotificationItem; unreadCount: number }> => {
  const response = await fetch(`${BACKEND_URL}/api/me/notifications/${notificationId}/read`, {
    method: "PATCH"
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { notification: NotificationItem; unreadCount: number };
};

export const markAllNotificationsAsRead = async (): Promise<{
  updatedCount: number;
  unreadCount: number;
}> => {
  const response = await fetch(`${BACKEND_URL}/api/me/notifications/read-all`, {
    method: "PATCH"
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { updatedCount: number; unreadCount: number };
};

export const fetchNotificationDeliveryStatus = async (): Promise<{ enabled: boolean }> => {
  const response = await fetch(`${BACKEND_URL}/api/debug/notifications-delivery`, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { enabled: boolean };
};

export const setNotificationDeliveryStatus = async (
  enabled: boolean
): Promise<{ enabled: boolean }> => {
  const response = await fetch(`${BACKEND_URL}/api/debug/notifications-delivery`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ enabled })
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as { enabled: boolean };
};
