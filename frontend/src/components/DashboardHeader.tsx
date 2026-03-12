"use client";

interface DashboardHeaderProps {
  userName: string;
  unreadCount: number;
  deliveryEnabled: boolean;
  deliveryLoading: boolean;
  connection: "connecting" | "connected" | "disconnected";
  onOpenNotifications: () => void;
  onToggleDelivery: () => Promise<void>;
}

const connectionStyle: Record<DashboardHeaderProps["connection"], string> = {
  connecting: "bg-amber-300/20 text-amber-100 ring-amber-300/40",
  connected: "bg-emerald-300/20 text-emerald-100 ring-emerald-300/40",
  disconnected: "bg-rose-300/20 text-rose-100 ring-rose-300/40"
};

const connectionLabel: Record<DashboardHeaderProps["connection"], string> = {
  connecting: "Socket conectando",
  connected: "Socket online",
  disconnected: "Socket offline"
};

export const DashboardHeader = ({
  userName,
  unreadCount,
  deliveryEnabled,
  deliveryLoading,
  connection,
  onOpenNotifications,
  onToggleDelivery
}: DashboardHeaderProps) => {
  return (
    <header className="top-nav">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-8 md:py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-cyan-100/70">Meu Ecommerce</p>
            <h1 className="mt-1 text-xl font-semibold text-cyan-50 md:text-2xl">Meus pedidos</h1>
            <p className="mt-1 text-sm text-slate-300">Usuario: {userName}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={deliveryLoading}
              onClick={() => void onToggleDelivery()}
              className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition ${
                deliveryEnabled
                  ? "bg-emerald-400/20 text-emerald-100 ring-emerald-300/40 hover:bg-emerald-400/30"
                  : "bg-rose-400/20 text-rose-100 ring-rose-300/40 hover:bg-rose-400/30"
              } ${deliveryLoading ? "cursor-not-allowed opacity-60" : "opacity-100"}`}
              aria-label="Alternar entrega de notificacoes"
            >
              {deliveryLoading
                ? "Atualizando..."
                : deliveryEnabled
                  ? "Entrega ON"
                  : "Entrega OFF"}
            </button>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${connectionStyle[connection]}`}
            >
              {connectionLabel[connection]}
            </span>

            <button
              type="button"
              onClick={onOpenNotifications}
              className="icon-button relative"
              aria-label="Abrir notificacoes"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M14.5 18a2.5 2.5 0 0 1-5 0" />
                <path d="M18.5 15.5h-13l1.5-2.5V9a5 5 0 0 1 10 0v4z" />
              </svg>

              {unreadCount > 0 ? (
                <span className="bell-badge absolute -right-2 -top-2 inline-flex min-w-6 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {unreadCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
