import { apiClient } from "@/services/http/client";
import type {
  BusinessProfile,
  BusinessSettingsResponse,
  BusinessSettingsUpdatePayload,
  IntegrationProvider,
  IntegrationTestPayload,
  IntegrationTestResponse,
  SyncAssistantResponse,
} from "@/types/api";

export async function getBusinessProfile(): Promise<BusinessProfile> {
  const { data } = await apiClient.get<BusinessProfile>("/api/business");
  return data;
}

export async function getBusinessSettings(): Promise<BusinessSettingsResponse> {
  const { data } = await apiClient.get<BusinessSettingsResponse>("/api/business/settings");
  return data;
}

export async function updateBusinessSettings(payload: BusinessSettingsUpdatePayload): Promise<BusinessSettingsResponse> {
  const { data } = await apiClient.put<BusinessSettingsResponse>("/api/business/settings", payload);
  return data;
}

export async function testBusinessIntegration(
  provider: IntegrationProvider,
  payload: IntegrationTestPayload,
): Promise<IntegrationTestResponse> {
  const { data } = await apiClient.post<IntegrationTestResponse>(`/api/business/settings/integrations/${provider}/test`, payload);
  return data;
}

export async function syncBusinessAssistant(businessId?: string): Promise<SyncAssistantResponse> {
  const { data } = await apiClient.post<SyncAssistantResponse>("/api/business/settings/assistant/sync", businessId ? { businessId } : {});
  return data;
}
