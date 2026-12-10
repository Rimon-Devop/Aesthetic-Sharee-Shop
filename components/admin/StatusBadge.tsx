import type { OrderStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`adm-badge adm-badge--${status}`}>{status}</span>;
}
