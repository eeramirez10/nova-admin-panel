import { cn } from "@/lib/utils";
import type { InquiryStatus } from "@/types/api";

const statusMap: Record<InquiryStatus, { label: string; className: string }> = {
  NEW: { label: "Nuevo", className: "bg-slate-200 text-slate-800" },
  QUALIFIED: { label: "Calificado", className: "bg-emerald-100 text-emerald-800" },
  PENDING_FOLLOWUP: { label: "Seguimiento", className: "bg-amber-100 text-amber-800" },
  APPOINTMENT_TENTATIVE: { label: "Cita tentativa", className: "bg-blue-100 text-blue-800" },
  APPOINTMENT_CONFIRMED: { label: "Cita confirmada", className: "bg-indigo-100 text-indigo-800" },
  CLOSED: { label: "Cerrado", className: "bg-zinc-200 text-zinc-800" }
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  const config = statusMap[status];
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", config.className)}>
      {config.label}
    </span>
  );
}
