import { apiClient } from "@/services/http/client";
import type { ConversationDetailResponse, ConversationListResponse, ConversationMessage } from "@/types/api";

export async function getConversations(): Promise<ConversationListResponse> {
  const { data } = await apiClient.get<ConversationListResponse>("/api/conversations");
  return data;
}

export async function getConversationDetail(conversationId: string): Promise<ConversationDetailResponse> {
  const [{ data: detail }, { data: messages }] = await Promise.all([
    apiClient.get<ConversationDetailResponse>(`/api/conversations/${conversationId}`),
    apiClient.get<ConversationMessage[]>(`/api/conversations/${conversationId}/messages`)
  ]);

  return {
    ...detail,
    messages
  };
}
