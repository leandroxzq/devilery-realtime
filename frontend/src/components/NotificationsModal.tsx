"use client";

import { formatDateTime } from "@/lib/formatDate";
import { NotificationItem } from "@/types/order";
import { StatusBadge } from "./StatusBadge";

interface NotificationsModalProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  latestNotificationId: string | null;
  loading: boolean;
  onClose: () => void;
  onMarkAsRead: (notificationId: string) => Promise<void>;
  onMarkAllAsRead: () => Promise<void>;
}

export const NotificationsModal = ({
  isOpen,
  notifications,
  unreadCount,
  latestNotificationId,
  loading,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead
}: NotificationsModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Fechar notificacoes"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
      />

      <aside className="drawer-panel drawer-open absolute right-0 top-0 h-full w-full max-w-md">
        <header className="flex items-center justify-between border-b border-slate-700/70 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-cyan-50">Notificacoes</h2>
            <p className="text-xs text-cyan-100/70">Nao lidas: {unreadCount}</p>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void onMarkAllAsRead()} className="button-soft">
              Marcar todas
            </button>
            <button type="button" onClick={onClose} className="button-muted">
              Fechar
            </button>
          </div>
        </header>

        <div className="h-[calc(100%-73px)] overflow-y-auto p-4">
          {loading ? (
            <p className="surface-muted p-4 text-sm text-slate-300">Carregando notificacoes...</p>
          ) : notifications.length === 0 ? (
            <p className="surface-muted border-dashed p-4 text-sm text-slate-300/90">
              Nenhuma notificacao registrada.
            </p>
          ) : (
            <ul className="space-y-3">
              {notifications.map((notification) => {
                const isLatest = notification.id === latestNotificationId;

                return (
                  <li
                    key={notification.id}
                    className={`rounded-xl border bg-slate-950/70 p-3 text-sm text-slate-200 ${
                      notification.read ? "border-slate-700" : "border-cyan-400/40"
                    } ${isLatest ? "notification-enter" : ""}`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="font-semibold text-cyan-50">Pedido {notification.orderId}</p>
                      <StatusBadge status={notification.status} />
                    </div>

                    <p className="text-sm text-slate-200">{notification.message}</p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-cyan-100/80">
                        {formatDateTime(notification.timestamp)}
                      </span>

                      {!notification.read ? (
                        <button
                          type="button"
                          onClick={() => void onMarkAsRead(notification.id)}
                          className="button-soft"
                        >
                          Marcar como lida
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-200">Lida</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};
