import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getBusinessProfile,
  getBusinessSettings,
  syncBusinessAssistant,
  testBusinessIntegration,
  updateBusinessSettings,
} from "@/services/api/business.service";
import type { BusinessSettingsUpdatePayload, IntegrationProvider, IntegrationTestPayload } from "@/types/api";

export function useBusiness() {
  const queryClient = useQueryClient();

  const businessQuery = useQuery({
    queryKey: ["business-profile"],
    queryFn: getBusinessProfile,
    staleTime: 60000,
  });

  const businessSettingsQuery = useQuery({
    queryKey: ["business-settings"],
    queryFn: getBusinessSettings,
    staleTime: 30000,
  });

  const saveSettingsMutation = useMutation({
    mutationFn: (payload: BusinessSettingsUpdatePayload) => updateBusinessSettings(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["business-settings"], data);
      queryClient.setQueryData(["business-profile"], data.profile);
    },
  });

  const testIntegrationMutation = useMutation({
    mutationFn: ({ provider, payload }: { provider: IntegrationProvider; payload: IntegrationTestPayload }) =>
      testBusinessIntegration(provider, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["business-settings"] });
    },
  });

  const syncAssistantMutation = useMutation({
    mutationFn: (businessId?: string) => syncBusinessAssistant(businessId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["business-settings"] });
    },
  });

  return {
    businessQuery,
    businessSettingsQuery,
    business: businessSettingsQuery.data?.profile ?? businessQuery.data,
    businessSettings: businessSettingsQuery.data,
    saveSettings: saveSettingsMutation.mutateAsync,
    saveSettingsMutation,
    testIntegration: testIntegrationMutation.mutateAsync,
    testIntegrationMutation,
    syncAssistant: syncAssistantMutation.mutateAsync,
    syncAssistantMutation,
  };
}
