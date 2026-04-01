import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getInquiries, getInquiryDetail, updateInquiryNotes, updateInquiryStatus } from "@/services/api/inquiries.service";
import type { InquiryStatus } from "@/types/api";

export function useInquiries() {
  const queryClient = useQueryClient();
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState<InquiryStatus | "">("");

  const inquiriesQuery = useQuery({
    queryKey: ["inquiries"],
    queryFn: getInquiries,
    staleTime: 10000
  });

  useEffect(() => {
    if (!selectedInquiryId && inquiriesQuery.data?.items?.length) {
      setSelectedInquiryId(inquiriesQuery.data.items[0].id);
    }
  }, [inquiriesQuery.data?.items, selectedInquiryId]);

  const inquiryDetailQuery = useQuery({
    queryKey: ["inquiry", selectedInquiryId],
    queryFn: () => getInquiryDetail(selectedInquiryId as string),
    enabled: Boolean(selectedInquiryId)
  });

  useEffect(() => {
    const detail = inquiryDetailQuery.data?.data;
    if (detail) {
      setNotesDraft(detail.notes ?? "");
      setStatusDraft(detail.status);
    }
  }, [inquiryDetailQuery.data?.data]);

  const updateStatusMutation = useMutation({
    mutationFn: ({ inquiryId, status }: { inquiryId: string; status: InquiryStatus }) => updateInquiryStatus(inquiryId, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["inquiry", variables.inquiryId] });
    }
  });

  const updateNotesMutation = useMutation({
    mutationFn: ({ inquiryId, notes }: { inquiryId: string; notes: string }) => updateInquiryNotes(inquiryId, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["inquiry", variables.inquiryId] });
    }
  });

  const filteredInquiries = useMemo(() => inquiriesQuery.data?.items ?? [], [inquiriesQuery.data?.items]);

  const saveStatus = async () => {
    if (!selectedInquiryId || !statusDraft) {
      return;
    }

    await updateStatusMutation.mutateAsync({
      inquiryId: selectedInquiryId,
      status: statusDraft
    });
  };

  const saveNotes = async () => {
    if (!selectedInquiryId) {
      return;
    }

    await updateNotesMutation.mutateAsync({
      inquiryId: selectedInquiryId,
      notes: notesDraft
    });
  };

  return {
    inquiriesQuery,
    inquiryDetailQuery,
    filteredInquiries,
    selectedInquiryId,
    setSelectedInquiryId,
    notesDraft,
    setNotesDraft,
    statusDraft,
    setStatusDraft,
    saveStatus,
    saveNotes,
    updateStatusMutation,
    updateNotesMutation
  };
}
