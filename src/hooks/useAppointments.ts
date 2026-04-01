import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelAppointment, confirmAppointment, getAppointmentDetail, getAppointments } from "@/services/api/appointments.service";
import { getServices } from "@/services/api/services.service";

export function useAppointments() {
  const queryClient = useQueryClient();
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);

  const appointmentsQuery = useQuery({
    queryKey: ["appointments"],
    queryFn: getAppointments,
    staleTime: 10000
  });

  const servicesQuery = useQuery({
    queryKey: ["services"],
    queryFn: getServices,
    staleTime: 30000
  });

  useEffect(() => {
    if (!selectedAppointmentId && appointmentsQuery.data?.length) {
      setSelectedAppointmentId(appointmentsQuery.data[0].id);
    }
  }, [appointmentsQuery.data, selectedAppointmentId]);

  const appointmentDetailQuery = useQuery({
    queryKey: ["appointment", selectedAppointmentId],
    queryFn: () => getAppointmentDetail(selectedAppointmentId as string),
    enabled: Boolean(selectedAppointmentId)
  });

  const confirmMutation = useMutation({
    mutationFn: ({ appointmentId, businessId }: { appointmentId: string; businessId?: string }) =>
      confirmAppointment(appointmentId, businessId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["appointment", variables.appointmentId] });
    }
  });

  const cancelMutation = useMutation({
    mutationFn: ({ appointmentId, businessId }: { appointmentId: string; businessId?: string }) =>
      cancelAppointment(appointmentId, businessId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["appointment", variables.appointmentId] });
    }
  });

  const servicesMap = useMemo(() => {
    return new Map((servicesQuery.data ?? []).map((service) => [service.id, service]));
  }, [servicesQuery.data]);

  const appointmentRows = useMemo(() => {
    return (appointmentsQuery.data ?? []).map((appointment) => {
      const matchedService = servicesMap.get(appointment.serviceId);

      return {
        ...appointment,
        serviceName: matchedService?.name || appointment.serviceName || null
      };
    });
  }, [appointmentsQuery.data, servicesMap]);

  const appointmentDetail = useMemo(() => {
    const detail = appointmentDetailQuery.data;
    if (!detail) return detail;

    const matchedService = servicesMap.get(detail.serviceId);

    return {
      ...detail,
      serviceName: matchedService?.name || detail.serviceName || null
    };
  }, [appointmentDetailQuery.data, servicesMap]);

  const confirmSelected = async () => {
    const detail = appointmentDetail;
    if (!selectedAppointmentId) return;
    await confirmMutation.mutateAsync({
      appointmentId: selectedAppointmentId,
      businessId: detail?.businessId
    });
  };

  const cancelSelected = async () => {
    const detail = appointmentDetail;
    if (!selectedAppointmentId) return;
    await cancelMutation.mutateAsync({
      appointmentId: selectedAppointmentId,
      businessId: detail?.businessId
    });
  };

  return {
    appointmentsQuery,
    servicesQuery,
    appointmentDetailQuery,
    appointmentDetail,
    appointmentRows,
    selectedAppointmentId,
    setSelectedAppointmentId,
    confirmSelected,
    cancelSelected,
    confirmMutation,
    cancelMutation
  };
}
