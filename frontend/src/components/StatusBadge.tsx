import { OrderStatus } from "@/types/order";

const statusClassMap: Record<OrderStatus, string> = {
  PREPARANDO: "bg-amber-400/20 text-amber-200 ring-1 ring-amber-300/40",
  ENVIADO: "bg-sky-400/20 text-sky-200 ring-1 ring-sky-300/40",
  ENTREGUE: "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/40"
};

interface StatusBadgeProps {
  status: OrderStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${statusClassMap[status]}`}
    >
      {status}
    </span>
  );
};
