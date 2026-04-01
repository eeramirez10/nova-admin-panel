import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getConversationDetail, getConversations } from "@/services/api/conversations.service";

export function useConversations() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const conversationsQuery = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
    staleTime: 10000,
    refetchInterval: 8000
  });

  useEffect(() => {
    if (!selectedConversationId && conversationsQuery.data?.length) {
      setSelectedConversationId(conversationsQuery.data[0].id);
    }
  }, [conversationsQuery.data, selectedConversationId]);

  const filteredConversations = useMemo(() => {
    const text = search.toLowerCase().trim();
    const list = conversationsQuery.data ?? [];

    if (!text) {
      return list;
    }

    return list.filter((item) => {
      const combined = `${item.id} ${item.leadName ?? ""} ${item.channelUserId ?? ""} ${item.stage} ${item.channelProvider}`.toLowerCase();
      return combined.includes(text);
    });
  }, [conversationsQuery.data, search]);

  const conversationDetailQuery = useQuery({
    queryKey: ["conversation", selectedConversationId],
    queryFn: () => getConversationDetail(selectedConversationId as string),
    enabled: Boolean(selectedConversationId),
    refetchInterval: 5000
  });

  return {
    conversationsQuery,
    conversationDetailQuery,
    filteredConversations,
    selectedConversationId,
    setSelectedConversationId,
    search,
    setSearch
  };
}
