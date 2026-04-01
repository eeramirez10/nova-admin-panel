import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { AppointmentStatusBadge } from "@/components/appointments/AppointmentStatusBadge";
import { useDashboard } from "@/hooks/useDashboard";

function resolveLeadName(fullName?: string | null, leadName?: string | null, fallback?: string) {
  if (fullName && fullName.trim().length > 0) return fullName;
  if (leadName && leadName.trim().length > 0) return leadName;
  return fallback || "Sin contacto";
}

function translateStage(stage?: string) {
  const map: Record<string, string> = {
    GREETING: "Saludo",
    QUALIFYING: "Calificando",
    INFORMATION: "Compartiendo información",
    PLAN_RECOMMENDATION: "Recomendando plan",
    SCHEDULING: "Agendando",
    PENDING_HUMAN: "Pendiente humano",
    COMPLETED: "Completada",
    COLLECTING_SERVICE: "Recopilando servicio"
  };

  return stage ? map[stage] ?? stage.replaceAll("_", " ").toLowerCase() : "Sin etapa";
}

function translateChannelMode(mode?: string) {
  const map: Record<string, string> = {
    in_person: "Presencial",
    video_call: "Videollamada"
  };

  return mode ? map[mode] ?? mode.replaceAll("_", " ") : "Sin canal";
}

function formatPrice(priceFrom?: number, priceTo?: number) {
  if (typeof priceFrom === "number" && typeof priceTo === "number") {
    if (priceFrom === priceTo) {
      return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceFrom);
    }

    return `${new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceFrom)} - ${new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceTo)}`;
  }

  if (typeof priceFrom === "number") {
    return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(priceFrom);
  }

  return "Costo no disponible";
}

export function DashboardPage() {
  const { metrics, healthQuery, appointmentsQuery, conversationsQuery, servicesQuery } = useDashboard();
  const servicesMap = new Map((servicesQuery.data ?? []).map((service) => [service.id, service]));

  return (
    <div className="space-y-5">
      <KpiGrid
        items={[
          { label: "Citas totales", value: metrics.totalAppointments, caption: "Registro acumulado" },
          { label: "Citas activas", value: metrics.activeAppointments, caption: "Confirmadas + tentativas" },
          { label: "Citas tentativas", value: metrics.tentativeAppointments, caption: "Requieren confirmación" },
          { label: "Conversaciones abiertas", value: metrics.openConversations, caption: "Canales activos" }
        ]}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
          <CardHeader>
            <CardTitle className="text-base">Próximas citas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(appointmentsQuery.data ?? []).slice(0, 6).map((item) => {
              const service = servicesMap.get(item.serviceId);

              return (
                <div key={item.id} className="space-y-2 rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{resolveLeadName(item.fullName, item.leadName, item.id)}</p>
                      <p className="text-xs text-muted-foreground">{new Date(item.startsAtUtc).toLocaleString("es-MX")}</p>
                    </div>
                    <AppointmentStatusBadge status={item.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{translateChannelMode(item.channelMode)} · {service?.name || item.serviceName || item.serviceId}</p>
                  <p className="text-sm text-muted-foreground">Costo: <span className="font-medium text-foreground">{formatPrice(service?.priceFrom, service?.priceTo)}</span></p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
          <CardHeader>
            <CardTitle className="text-base">Monitoreo del panel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <p className="text-sm text-muted-foreground">Estado API</p>
              <p className="text-sm font-semibold text-foreground">{healthQuery.data?.ok ? "Operativa" : "Sin respuesta"}</p>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <p className="text-sm text-muted-foreground">Servicios cargados</p>
              <p className="text-sm font-semibold text-foreground">{servicesQuery.data?.length ?? 0}</p>
            </div>
            <Separator />
            <div className="space-y-2">
              {(conversationsQuery.data ?? []).slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <p className="font-medium text-foreground">{resolveLeadName(item.fullName, item.leadName, item.channelUserId)}</p>
                  <p className="text-muted-foreground">{translateStage(item.stage)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
