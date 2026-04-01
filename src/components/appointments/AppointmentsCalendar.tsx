import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppointmentStatusBadge } from "@/components/appointments/AppointmentStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AppointmentListItem } from "@/types/api";

type AppointmentsCalendarProps = {
  appointments: AppointmentListItem[];
  selectedAppointmentId: string | null;
  onSelectAppointment: (appointmentId: string) => void;
};

type CalendarDay = {
  key: string;
  date: Date;
  inCurrentMonth: boolean;
  isToday: boolean;
  isPast: boolean;
  appointments: AppointmentListItem[];
};

const WEEK_DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function formatDayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function buildMonthGrid(month: Date, appointments: AppointmentListItem[]) {
  const firstDay = startOfMonth(month);
  const lastDay = endOfMonth(month);
  const gridStart = new Date(firstDay);
  gridStart.setDate(firstDay.getDate() - firstDay.getDay());
  const gridEnd = new Date(lastDay);
  gridEnd.setDate(lastDay.getDate() + (6 - lastDay.getDay()));

  const today = startOfDay(new Date());
  const byDay = new Map<string, AppointmentListItem[]>();

  appointments.forEach((appointment) => {
    const startsAt = new Date(appointment.startsAtUtc);
    const key = formatDayKey(startsAt);
    const bucket = byDay.get(key) ?? [];
    bucket.push(appointment);
    byDay.set(key, bucket);
  });

  const days: CalendarDay[] = [];
  const cursor = new Date(gridStart);

  while (cursor <= gridEnd) {
    const dayDate = new Date(cursor);
    const key = formatDayKey(dayDate);
    const dayAppointments = (byDay.get(key) ?? []).slice().sort((a, b) => {
      return new Date(a.startsAtUtc).getTime() - new Date(b.startsAtUtc).getTime();
    });

    days.push({
      key,
      date: dayDate,
      inCurrentMonth: dayDate.getMonth() === month.getMonth(),
      isToday: dayDate.getTime() === today.getTime(),
      isPast: dayDate.getTime() < today.getTime(),
      appointments: dayAppointments
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

function formatMonthLabel(date: Date) {
  return date.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });
}

function formatDayLabel(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatTimeRange(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);

  return `${startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${endDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  })}`;
}

function resolveLeadName(fullName?: string | null, leadName?: string | null, leadId?: string) {
  if (fullName && fullName.trim().length > 0) return fullName;
  if (leadName && leadName.trim().length > 0) return leadName;
  return leadId || "Sin lead";
}

function getDensityTone(count: number) {
  if (count >= 4) return "bg-primary/18 border-primary/30";
  if (count >= 2) return "bg-primary/10 border-primary/20";
  if (count >= 1) return "bg-primary/6 border-border";
  return "border-border";
}

export function AppointmentsCalendar({ appointments, selectedAppointmentId, onSelectAppointment }: AppointmentsCalendarProps) {
  const today = startOfDay(new Date());
  const [visibleMonth, setVisibleMonth] = React.useState(startOfMonth(today));
  const [selectedDayKey, setSelectedDayKey] = React.useState(formatDayKey(today));

  const monthDays = React.useMemo(() => buildMonthGrid(visibleMonth, appointments), [appointments, visibleMonth]);

  const selectedDay = monthDays.find((day) => day.key === selectedDayKey) ?? monthDays.find((day) => day.isToday) ?? monthDays[0];

  React.useEffect(() => {
    if (!selectedAppointmentId) return;
    const selected = appointments.find((item) => item.id === selectedAppointmentId);
    if (!selected) return;

    const startsAt = new Date(selected.startsAtUtc);
    setVisibleMonth(startOfMonth(startsAt));
    setSelectedDayKey(formatDayKey(startsAt));
  }, [appointments, selectedAppointmentId]);

  const totalInMonth = monthDays.reduce((acc, day) => acc + day.appointments.length, 0);
  const dayAppointments = selectedDay?.appointments ?? [];

  return (
    <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
      <CardHeader>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-base">Calendario de citas</CardTitle>
            <CardDescription>
              Consulta citas pasadas, del mes actual y próximas desde una sola vista.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <Button variant="outline" size="icon-sm" onClick={() => setVisibleMonth(addMonths(visibleMonth, -1))}>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setVisibleMonth(startOfMonth(today))}>
              Hoy
            </Button>
            <Button variant="outline" size="icon-sm" onClick={() => setVisibleMonth(addMonths(visibleMonth, 1))}>
              <ChevronRight />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-lg font-semibold capitalize text-foreground">{formatMonthLabel(visibleMonth)}</p>
            <p className="text-sm text-muted-foreground">{totalInMonth} cita(s) en este rango mensual</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1">
              <span className="size-2 rounded-full bg-primary/80" /> Días con citas
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1">
              <span className="size-2 rounded-full bg-muted-foreground/70" /> Días pasados
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {WEEK_DAYS.map((day) => (
            <div key={day} className="px-2 py-1 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {day}
            </div>
          ))}

          {monthDays.map((day) => {
            const isSelected = day.key === selectedDay?.key;
            const hasAppointments = day.appointments.length > 0;

            return (
              <button
                key={day.key}
                type="button"
                onClick={() => setSelectedDayKey(day.key)}
                className={cn(
                  "flex min-h-28 flex-col rounded-xl border p-2 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  getDensityTone(day.appointments.length),
                  !day.inCurrentMonth && "opacity-45",
                  day.isPast && "text-muted-foreground",
                  isSelected && "border-primary bg-primary/10 shadow-sm"
                )}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex size-7 items-center justify-center rounded-full text-sm font-medium",
                      day.isToday && "bg-primary text-primary-foreground",
                      !day.isToday && hasAppointments && "bg-background/80 text-foreground",
                      !day.isToday && !hasAppointments && "text-muted-foreground"
                    )}
                  >
                    {day.date.getDate()}
                  </span>
                  {hasAppointments ? <span className="rounded-full bg-background/80 px-2 py-0.5 text-[11px] font-medium text-foreground">{day.appointments.length}</span> : null}
                </div>

                <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                  {day.appointments.slice(0, 3).map((appointment) => (
                    <div
                      key={appointment.id}
                      className={cn(
                        "truncate rounded-md px-2 py-1 text-[11px] font-medium",
                        appointment.id === selectedAppointmentId ? "bg-primary text-primary-foreground" : "bg-background/75 text-foreground"
                      )}
                    >
                      {new Date(appointment.startsAtUtc).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {resolveLeadName(
                        appointment.fullName,
                        appointment.leadName,
                        appointment.leadId
                      )}
                    </div>
                  ))}
                  {day.appointments.length > 3 ? (
                    <span className="px-2 text-[11px] text-muted-foreground">+{day.appointments.length - 3} más</span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border bg-muted/30 p-4">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-foreground">{selectedDay ? formatDayLabel(selectedDay.date) : "Sin fecha"}</p>
              <p className="text-sm text-muted-foreground">{dayAppointments.length} cita(s) para este día</p>
            </div>
          </div>

          {dayAppointments.length > 0 ? (
            <div className="flex flex-col gap-3">
              {dayAppointments.map((appointment) => {
                const isActive = appointment.id === selectedAppointmentId;

                return (
                  <button
                    key={appointment.id}
                    type="button"
                    onClick={() => onSelectAppointment(appointment.id)}
                    className={cn(
                      "flex flex-col gap-3 rounded-xl border bg-background p-3 text-left transition-colors hover:bg-accent/40 md:flex-row md:items-center md:justify-between",
                      isActive && "border-primary bg-primary/5"
                    )}
                  >
                    <div className="flex flex-col gap-1">
                      <p className="font-medium text-foreground">{resolveLeadName(appointment.fullName, appointment.leadName, appointment.leadId)}</p>
                      <p className="text-sm text-muted-foreground">{appointment.serviceName || appointment.serviceId}</p>
                      <p className="text-sm text-muted-foreground">{formatTimeRange(appointment.startsAtUtc, appointment.endsAtUtc)}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <AppointmentStatusBadge status={appointment.status} />
                      <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                        {appointment.channelMode.replaceAll("_", " ")}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No hay citas en este día. Navega a meses pasados o futuros para explorar el historial completo.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
