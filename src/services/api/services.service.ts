import { apiClient } from "@/services/http/client";
import type { ServiceItem, ServiceListResponse } from "@/types/api";

export type UpsertServicePayload = {
  businessId?: string;
  name: string;
  description: string;
  durationMinutes: number;
  mode: string;
  slotIntervalMinutes: number;
  capacity: number;
  priceFrom?: number;
  priceTo?: number;
};

export async function getServices(): Promise<ServiceListResponse> {
  const { data } = await apiClient.get<ServiceListResponse>("/api/services");
  return data;
}

export async function createService(payload: UpsertServicePayload): Promise<ServiceItem> {
  const { data } = await apiClient.post<ServiceItem>("/api/services", payload);
  return data;
}

export async function updateService(serviceId: string, payload: UpsertServicePayload): Promise<ServiceItem> {
  const { data } = await apiClient.put<ServiceItem>(`/api/services/${serviceId}`, payload);
  return data;
}
