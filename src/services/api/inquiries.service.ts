import { apiClient } from "@/services/http/client";
import type { InquiryDetailResponse, InquiryListResponse, InquiryStatus } from "@/types/api";

export async function getInquiries(): Promise<InquiryListResponse> {
  const { data } = await apiClient.get<InquiryListResponse>("/api/inquiries");
  return data;
}

export async function getInquiryDetail(inquiryId: string): Promise<InquiryDetailResponse> {
  const { data } = await apiClient.get<InquiryDetailResponse>(`/api/inquiries/${inquiryId}`);
  return data;
}

export async function updateInquiryStatus(inquiryId: string, status: InquiryStatus): Promise<InquiryDetailResponse> {
  const { data } = await apiClient.post<InquiryDetailResponse>(`/api/inquiries/${inquiryId}/status`, { status });
  return data;
}

export async function updateInquiryNotes(inquiryId: string, notes: string): Promise<InquiryDetailResponse> {
  const { data } = await apiClient.post<InquiryDetailResponse>(`/api/inquiries/${inquiryId}/notes`, { notes });
  return data;
}
