import { apiClient } from "@/services/http/client";
import type { AppointmentDetailResponse, AppointmentListResponse } from "@/types/api";

export async function getAppointments(): Promise<AppointmentListResponse> {
  const { data } = await apiClient.get<AppointmentListResponse>("/api/appointments");

  console.log(data)
  return data;
}

export async function getAppointmentDetail(appointmentId: string): Promise<AppointmentDetailResponse> {
  const { data } = await apiClient.get<AppointmentDetailResponse>(`/api/appointments/${appointmentId}`);
  return data;
}

export async function confirmAppointment(appointmentId: string, businessId?: string): Promise<AppointmentDetailResponse> {
  const { data } = await apiClient.post<AppointmentDetailResponse>(`/api/appointments/${appointmentId}/confirm`, {
    ...(businessId ? { businessId } : {})
  });
  return data;
}

export async function cancelAppointment(appointmentId: string, businessId?: string): Promise<AppointmentDetailResponse> {
  const { data } = await apiClient.post<AppointmentDetailResponse>(`/api/appointments/${appointmentId}/cancel`, {
    ...(businessId ? { businessId } : {})
  });
  return data;
}
