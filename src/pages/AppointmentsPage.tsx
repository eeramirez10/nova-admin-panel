import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { AppointmentsCalendar } from "@/components/appointments/AppointmentsCalendar";
import { AppointmentStatusBadge } from "@/components/appointments/AppointmentStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppointments } from "@/hooks/useAppointments";

function formatDateTime(value?: string) {
  if (!value) return "-";
  return new Date(value).toLocaleString();
}

function resolveLeadName(fullName?: string | null, leadName?: string | null, leadId?: string) {
  if (fullName && fullName.trim().length > 0) return fullName;
  if (leadName && leadName.trim().length > 0) return leadName;
  return leadId || "Sin lead";
}

const STATUS_FILTERS = [
  { key: "all", label: "Todas" },
  { key: "pending", label: "Pendientes" },
  { key: "confirmed", label: "Confirmadas" },
  { key: "tentative", label: "Tentativas" },
  { key: "cancelled", label: "Canceladas" }
] as const;

export function AppointmentsPage() {
  const {
    appointmentRows,
    selectedAppointmentId,
    setSelectedAppointmentId,
    appointmentDetailQuery,
    appointmentDetail,
    confirmSelected,
    cancelSelected,
    confirmMutation,
    cancelMutation
  } = useAppointments();

  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]["key"]>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAppointments = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return appointmentRows.filter((item) => {
      const matchesStatus = statusFilter === "all" ? true : item.status === statusFilter;
      if (!matchesStatus) return false;

      if (!normalizedSearch) return true;

      const leadName = resolveLeadName(item.fullName, item.leadName, item.leadId).toLowerCase();
      const serviceName = (item.serviceName || item.serviceId || "").toLowerCase();
      const channelMode = item.channelMode.toLowerCase();

      return leadName.includes(normalizedSearch) || serviceName.includes(normalizedSearch) || channelMode.includes(normalizedSearch);
    });
  }, [appointmentRows, searchQuery, statusFilter]);

  const detail = appointmentDetail ?? appointmentDetailQuery.data;

  return (
    <div className="flex flex-col gap-5">

      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardHeader>
          <CardTitle className="text-base">Filtros de citas</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar por lead, servicio o canal"
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => {
              const isActive = statusFilter === filter.key;

              return (
                <Button
                  key={filter.key}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter(filter.key)}
                >
                  {filter.label}
                </Button>
              );
            })}

            {(statusFilter !== "all" || searchQuery.trim().length > 0) ? (
              <Button variant="ghost" size="sm" onClick={() => {
                setStatusFilter("all");
                setSearchQuery("");
              }}>
                Limpiar filtros
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>


      <div className="grid grid-cols-1  gap-4  xl:grid-cols-2">

        <div>

          <AppointmentsCalendar
            appointments={filteredAppointments}
            selectedAppointmentId={selectedAppointmentId}
            onSelectAppointment={setSelectedAppointmentId}
          />

        </div>



        <div className="grid grid-cols-1 gap-5 ">


          <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
            <CardHeader>
              <CardTitle className="text-base">Listado de citas</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lead</TableHead>
                    <TableHead>Servicio</TableHead>
                    <TableHead>Inicio</TableHead>
                    <TableHead>Canal</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.length > 0 ? (
                    filteredAppointments.map((item) => (
                      <TableRow
                        key={item.id}
                        className={item.id === selectedAppointmentId ? "bg-muted/60" : "cursor-pointer"}
                        onClick={() => setSelectedAppointmentId(item.id)}
                      >
                        <TableCell className="font-medium">{resolveLeadName(item.fullName, item.leadName, item.leadId)}</TableCell>
                        <TableCell>{item.serviceName || item.serviceId}</TableCell>
                        <TableCell>{formatDateTime(item.startsAtUtc)}</TableCell>
                        <TableCell>{item.channelMode.replaceAll("_", " ")}</TableCell>
                        <TableCell>
                          <AppointmentStatusBadge status={item.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                        No encontramos citas con los filtros actuales.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
            <CardHeader>
              <CardTitle className="text-base">Detalle y acciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {detail ? (
                <>
                  <div className="space-y-1 rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Lead</p>
                    <p className="font-medium text-foreground">{resolveLeadName(detail.fullName, detail.leadName, detail.leadId)}</p>
                  </div>
                  <div className="space-y-1 rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Horario</p>
                    <p className="font-medium text-foreground">
                      {formatDateTime(detail.startsAtUtc)} → {formatDateTime(detail.endsAtUtc)}
                    </p>
                  </div>
                  <div className="space-y-1 rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Servicio</p>
                    <p className="font-medium text-foreground">{detail.serviceName || detail.serviceId}</p>
                  </div>
                  <div className="space-y-1 rounded-lg border p-3">
                    <p className="text-sm text-muted-foreground">Notas</p>
                    <p className="font-medium text-foreground">{detail.notes || "Sin notas"}</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Button className="w-full gap-2" onClick={confirmSelected} disabled={confirmMutation.isPending}>
                      <Check className="size-4" />
                      Confirmar
                    </Button>
                    <Button variant="secondary" className="w-full gap-2" onClick={cancelSelected} disabled={cancelMutation.isPending}>
                      <X className="size-4" />
                      Cancelar
                    </Button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Selecciona una cita para ver su detalle.</p>
              )}
            </CardContent>
          </Card>




        </div>

      </div>





    </div>
  );
}
