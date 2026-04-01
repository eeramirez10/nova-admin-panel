import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createService, getServices, updateService, type UpsertServicePayload } from "@/services/api/services.service";
import type { ServiceItem } from "@/types/api";

export function useServices() {
  const queryClient = useQueryClient();
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const servicesQuery = useQuery({
    queryKey: ["services"],
    queryFn: getServices,
    staleTime: 30000
  });

  const createMutation = useMutation({
    mutationFn: (payload: UpsertServicePayload) => createService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setIsModalOpen(false);
      setEditingService(null);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ serviceId, payload }: { serviceId: string; payload: UpsertServicePayload }) => updateService(serviceId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setIsModalOpen(false);
      setEditingService(null);
    }
  });

  const services = useMemo(() => servicesQuery.data ?? [], [servicesQuery.data]);

  const openCreateModal = () => {
    setEditingService(null);
    setIsModalOpen(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
  };

  const saveService = async (payload: UpsertServicePayload) => {
    if (editingService) {
      await updateMutation.mutateAsync({ serviceId: editingService.id, payload });
      return;
    }

    await createMutation.mutateAsync(payload);
  };

  return {
    servicesQuery,
    services,
    editingService,
    isModalOpen,
    openCreateModal,
    openEditModal,
    closeModal,
    saveService,
    isSaving: createMutation.isPending || updateMutation.isPending
  };
}
