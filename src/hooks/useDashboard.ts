import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAppointments } from "@/services/api/appointments.service";
import { getConversations } from "@/services/api/conversations.service";
import { getHealth } from "@/services/api/health.service";
import { getServices } from "@/services/api/services.service";

export function useDashboard() {
  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: 30000
  });

  const appointmentsQuery = useQuery({
    queryKey: ["appointments"],
    queryFn: getAppointments,
    staleTime: 10000
  });

  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
    staleTime: 10000
  });

  const servicesQuery = useQuery({
    queryKey: ["services"],
    queryFn: getServices,
    staleTime: 30000
  });

  const metrics = useMemo(() => {
    const appointments = appointmentsQuery.data ?? [];
    const conversations = conversationsQuery.data ?? [];
    const services = servicesQuery.data ?? [];

    const activeAppointments = appointments.filter((item) => item.status !== "cancelled").length;
    const tentativeAppointments = appointments.filter((item) => item.status === "tentative").length;
    const openConversations = conversations.filter((item) => item.status === "open").length;

    return {
      totalAppointments: appointments.length,
      activeAppointments,
      tentativeAppointments,
      openConversations,
      totalServices: services.length
    };
  }, [appointmentsQuery.data, conversationsQuery.data, servicesQuery.data]);

  return {
    metrics,
    healthQuery,
    appointmentsQuery,
    conversationsQuery,
    servicesQuery
  };
}
