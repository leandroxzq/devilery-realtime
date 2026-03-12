"use client";

import { ORDER_STATUSES, Order, OrderStatus } from "@/types/order";
import { StatusBadge } from "./StatusBadge";
import { formatDateTime } from "@/lib/formatDate";

const actionLabelMap: Record<OrderStatus, string> = {
  PREPARANDO: "Preparar pedido",
  ENVIADO: "Enviar pedido",
  ENTREGUE: "Entregar pedido"
};

interface OrderCardProps {
  order: Order;
  isSubmitting: boolean;
  highlight: boolean;
  onChangeStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export const OrderCard = ({
  order,
  isSubmitting,
  highlight,
  onChangeStatus
}: OrderCardProps) => {
  const orderedHistory = [...order.history].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <article className={`surface p-5 transition duration-300 ${highlight ? "card-highlight shadow-glow" : ""}`}>
      <header className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-cyan-100/70">Pedido {order.id}</p>
          <h3 className="text-lg font-semibold text-cyan-50">Status atual</h3>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {ORDER_STATUSES.map((status) => {
          const selected = order.status === status;

          return (
            <button
              key={status}
              type="button"
              disabled={isSubmitting || selected}
              onClick={() => onChangeStatus(order.id, status)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold tracking-wide transition ${
                selected
                  ? "cursor-not-allowed bg-cyan-300/20 text-cyan-100 ring-1 ring-cyan-200/35"
                  : "bg-cyan-400/15 text-cyan-50 hover:bg-cyan-300/30"
              } ${isSubmitting ? "opacity-60" : "opacity-100"}`}
            >
              {actionLabelMap[status]}
            </button>
          );
        })}
      </div>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-cyan-100">Historico de status</h4>
        <ul className="space-y-2">
          {orderedHistory.map((entry, index) => (
            <li
              key={`${entry.status}-${entry.timestamp}-${index}`}
              className="flex items-center justify-between rounded-lg border border-slate-700/70 bg-slate-950/50 px-3 py-2 text-xs text-slate-200"
            >
              <span>{entry.status}</span>
              <span className="font-mono text-cyan-100/80">{formatDateTime(entry.timestamp)}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
};
