export type AppointmentStatus = "confirmed" | "tentative" | "cancelled" | "pending";

export type ConversationStage =
  | "GREETING"
  | "QUALIFYING"
  | "INFORMATION"
  | "PLAN_RECOMMENDATION"
  | "SCHEDULING"
  | "PENDING_HUMAN"
  | "COMPLETED"
  | string;

export type AppointmentListItem = {
  id: string;
  businessId: string;
  serviceId: string;
  leadId: string;
  fullName?: string | null;
  leadName?: string | null;
  serviceName?: string | null;
  status: AppointmentStatus | string;
  startsAtUtc: string;
  endsAtUtc: string;
  timezone: string;
  channelMode: string;
  channel?: string | null;
  meetingLink?: string | null;
  notes?: string | null;
};

export type AppointmentDetail = AppointmentListItem;

export type AppointmentListResponse = AppointmentListItem[];
export type AppointmentDetailResponse = AppointmentDetail;

export type ConversationListItem = {
  id: string;
  businessId: string;
  leadId: string;
  fullName?: string | null;
  leadName?: string | null;
  channelProvider: string;
  channelUserId: string;
  stage: ConversationStage;
  status: "open" | "closed" | "archived" | string;
  assistantThreadId?: string | null;
  lastMessageAt?: string | null;
};

export type ConversationMessage = {
  id: string;
  conversationId?: string;
  direction?: "IN" | "OUT" | string;
  sender?: "customer" | "assistant" | "system" | string;
  text?: string;
  content?: string;
  createdAt?: string;
  timestamp?: string;
};

export type ConversationDetail = ConversationListItem & {
  messages?: ConversationMessage[];
};

export type ConversationListResponse = ConversationListItem[];
export type ConversationDetailResponse = ConversationDetail;

export type InquiryStatus =
  | "NEW"
  | "QUALIFIED"
  | "PENDING_FOLLOWUP"
  | "APPOINTMENT_TENTATIVE"
  | "APPOINTMENT_CONFIRMED"
  | "CLOSED";

export type InquiryListItem = {
  id: string;
  folio: string;
  status: InquiryStatus;
  mainNeed?: string | null;
  recommendedPlan?: string | null;
};

export type InquiryDetail = InquiryListItem & {
  notes?: string | null;
};

export type InquiryListResponse = {
  items: InquiryListItem[];
};

export type InquiryDetailResponse = {
  data: InquiryDetail;
};

export type ServiceItem = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  mode: string;
  slotIntervalMinutes: number;
  capacity: number;
  priceFrom?: number;
  priceTo?: number;
};

export type ServiceListResponse = ServiceItem[];

export type BusinessHour = {
  label: string;
  value: string;
};

export type BusinessProfile = {
  id: string;
  name: string;
  legalName?: string | null;
  displayName?: string | null;
  timezone: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  appointmentPolicy: string;
  notes: string;
  businessHours?: BusinessHour[];
};

export type AssistantSettings = {
  assistantDisplayName?: string | null;
  welcomeMessage?: string | null;
  systemPrompt?: string | null;
  language: string;
  tone: string;
  openAiAssistantId?: string | null;
  openAiModel?: string | null;
};

export type IntegrationProvider = "OPENAI" | "META_WHATSAPP" | "TWILIO_WHATSAPP" | "SMTP";

export type BusinessIntegration = {
  provider: IntegrationProvider;
  enabled: boolean;
  label?: string | null;
  baseUrl?: string | null;
  accountId?: string | null;
  config: Record<string, unknown>;
  maskedSecrets: Record<string, string>;
  lastTestStatus?: string | null;
  lastTestMessage?: string | null;
  lastTestedAt?: string | null;
};

export type BusinessSettingsResponse = {
  profile: BusinessProfile;
  assistant: AssistantSettings;
  integrations: BusinessIntegration[];
};

export type BusinessIntegrationUpdatePayload = {
  provider: IntegrationProvider;
  enabled?: boolean;
  label?: string | null;
  baseUrl?: string | null;
  accountId?: string | null;
  config?: Record<string, unknown>;
  secrets?: Record<string, string>;
};

export type BusinessSettingsUpdatePayload = {
  businessId?: string;
  profile: {
    name: string;
    legalName?: string | null;
    displayName?: string | null;
    timezone: string;
    contactPhone?: string | null;
    contactEmail?: string | null;
    address?: string | null;
    website?: string | null;
    appointmentPolicy?: string | null;
    notes?: string | null;
    businessHours?: BusinessHour[];
  };
  assistant: AssistantSettings;
  integrations?: BusinessIntegrationUpdatePayload[];
};

export type IntegrationTestPayload = BusinessIntegrationUpdatePayload & {
  businessId?: string;
  openAiAssistantId?: string | null;
};

export type IntegrationTestResponse = {
  ok: boolean;
  message: string;
  checkedAt: string;
  details?: Record<string, unknown>;
};

export type SyncAssistantResponse = {
  assistantId: string;
  name: string;
  model: string;
  created: boolean;
  syncedAt: string;
};

export type HealthResponse = {
  ok: boolean;
  service?: string;
  date?: string;
};
