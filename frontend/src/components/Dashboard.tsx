"use client";

import { useEffect, useState } from "react";
import {
  fetchMyNotifications,
  fetchMyOrders,
  fetchNotificationDeliveryStatus,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  setNotificationDeliveryStatus,
  updateOrderStatus
} from "@/lib/api";
import { getSocket } from "@/lib/socket";
import {
  CurrentUser,
  NotificationItem,
  Order,
  OrderStatus,
  RealtimeOrderPayload
} from "@/types/order";
import { DashboardHeader } from "./DashboardHeader";
import { NotificationsModal } from "./NotificationsModal";
import { OrdersBoard } from "./OrdersBoard";

type ConnectionState = "connecting" | "connected" | "disconnected";

const sortOrders = (orders: Order[]): Order[] => {
  return [...orders].sort((a, b) => a.id.localeCompare(b.id));
};

const sortNotifications = (notifications: NotificationItem[]): NotificationItem[] => {
  return [...notifications].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
};

export const Dashboard = () => {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotificationId, setLatestNotificationId] = useState<string | null>(null);
  const [highlightOrderId, setHighlightOrderId] = useState<string | null>(null);
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connection, setConnection] = useState<ConnectionState>("connecting");
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setLoadingNotifications(true);
      setError(null);

      try {
        const [ordersPayload, notificationsPayload, deliveryStatus] = await Promise.all([
          fetchMyOrders(),
          fetchMyNotifications(),
          fetchNotificationDeliveryStatus()
        ]);

        setUser(ordersPayload.user);
        setOrders(sortOrders(ordersPayload.orders));
        setNotifications(sortNotifications(notificationsPayload.notifications));
        setUnreadCount(notificationsPayload.unreadCount);
        setDeliveryEnabled(deliveryStatus.enabled);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Falha ao carregar dados.";
        setError(message);
      } finally {
        setLoading(false);
        setLoadingNotifications(false);
      }
    };

    void loadInitialData();
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      setConnection("connected");
    };

    const onDisconnect = () => {
      setConnection("disconnected");
    };

    const onRealtimeOrder = (payload: RealtimeOrderPayload) => {
      setOrders((current) => {
        const next = current.filter((order) => order.id !== payload.order.id);
        next.push(payload.order);
        return sortOrders(next);
      });

      setNotifications((current) => {
        const next = current.filter((notification) => notification.id !== payload.notification.id);
        next.unshift(payload.notification);
        return sortNotifications(next).slice(0, 40);
      });

      setUnreadCount(payload.unreadCount);
      setLatestNotificationId(payload.notification.id);
      setHighlightOrderId(payload.order.id);
      setError(null);

      window.setTimeout(() => {
        setHighlightOrderId((activeOrderId) =>
          activeOrderId === payload.order.id ? null : activeOrderId
        );
      }, 1800);
    };

    setConnection(socket.connected ? "connected" : "connecting");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("orders:status-updated", onRealtimeOrder);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("orders:status-updated", onRealtimeOrder);
    };
  }, []);

  const handleChangeStatus = async (orderId: string, status: OrderStatus) => {
    const actionId = `${orderId}:${status}`;
    setPendingAction(actionId);
    setError(null);

    try {
      await updateOrderStatus(orderId, status);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Nao foi possivel atualizar o status.";
      setError(message);
    } finally {
      setPendingAction(null);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    setError(null);

    try {
      const response = await markNotificationAsRead(notificationId);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId ? response.notification : notification
        )
      );
      setUnreadCount(response.unreadCount);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Falha ao marcar notificacao.";
      setError(message);
    }
  };

  const handleMarkAllAsRead = async () => {
    setError(null);

    try {
      const response = await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          read: true
        }))
      );
      setUnreadCount(response.unreadCount);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Falha ao marcar notificacoes.";
      setError(message);
    }
  };

  const handleToggleDelivery = async () => {
    setDeliveryLoading(true);
    setError(null);

    try {
      const response = await setNotificationDeliveryStatus(!deliveryEnabled);
      setDeliveryEnabled(response.enabled);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Falha ao alternar entrega.";
      setError(message);
    } finally {
      setDeliveryLoading(false);
    }
  };

  return (
    <main className="min-h-screen">
      <DashboardHeader
        userName={user?.name ?? "Carregando..."}
        unreadCount={unreadCount}
        deliveryEnabled={deliveryEnabled}
        deliveryLoading={deliveryLoading}
        connection={connection}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onToggleDelivery={handleToggleDelivery}
      />

      <section className="px-4 pb-8 pt-6 md:px-8">
        <div className="mx-auto max-w-7xl">
          {error ? <div className="error-banner mb-5">{error}</div> : null}

          <OrdersBoard
            loading={loading}
            orders={orders}
            pendingAction={pendingAction}
            highlightOrderId={highlightOrderId}
            onChangeStatus={handleChangeStatus}
          />
        </div>
      </section>

      <NotificationsModal
        isOpen={isNotificationsOpen}
        notifications={notifications}
        unreadCount={unreadCount}
        latestNotificationId={latestNotificationId}
        loading={loadingNotifications}
        onClose={() => setIsNotificationsOpen(false)}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
      />
    </main>
  );
};
