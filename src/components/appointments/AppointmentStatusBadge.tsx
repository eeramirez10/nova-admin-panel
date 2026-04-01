import { cn } from "@/lib/utils";

const statusMap: Record<string, { label: string; className: string }> = {
  confirmed: { label: "Confirmada", className: "border-transparent bg-primary/12 text-primary" },
  tentative: { label: "Tentativa", className: "border-transparent bg-chart-4/20 text-foreground" },
  cancelled: { label: "Cancelada", className: "border-transparent bg-destructive/12 text-destructive" },
  pending: { label: "Pendiente", className: "border-border bg-muted text-muted-foreground" }
};

export function AppointmentStatusBadge({ status }: { status: string }) {
  const config = statusMap[status] ?? {
    label: status,
    className: "bg-zinc-200 text-zinc-800"
  };

  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize", config.className)}>
      {config.label}
    </span>
  );
}
