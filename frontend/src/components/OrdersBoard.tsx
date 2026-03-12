"use client";

import { Order, OrderStatus } from "@/types/order";
import { OrderCard } from "./OrderCard";

interface OrdersBoardProps {
  loading: boolean;
  orders: Order[];
  pendingAction: string | null;
  highlightOrderId: string | null;
  onChangeStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export const OrdersBoard = ({
  loading,
  orders,
  pendingAction,
  highlightOrderId,
  onChangeStatus
}: OrdersBoardProps) => {
  if (loading) {
    return (
      <div className="surface p-8 text-center text-cyan-100/90">
        Carregando pedidos...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="surface p-8 text-center text-slate-300">
        Nenhum pedido encontrado.
      </div>
    );
  }

  return (
    <section className="grid gap-4 md:grid-cols-2">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          highlight={highlightOrderId === order.id}
          isSubmitting={pendingAction !== null && pendingAction.startsWith(`${order.id}:`)}
          onChangeStatus={onChangeStatus}
        />
      ))}
    </section>
  );
};
