import { useEffect, useMemo, useState } from "react";
import {
  Bot,
  Building2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Globe,
  KeyRound,
  Loader2,
  MessageSquareText,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Trash2,
} from "lucide-react";
import { env } from "@/config/env";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useBusiness } from "@/hooks/useBusiness";
import type {
  AssistantSettings,
  BusinessHour,
  BusinessIntegration,
  BusinessSettingsResponse,
  BusinessSettingsUpdatePayload,
  IntegrationProvider,
  IntegrationTestPayload,
} from "@/types/api";

type BusinessSettingsForm = {
  profile: {
    name: string;
    legalName: string;
    displayName: string;
    timezone: string;
    phone: string;
    email: string;
    address: string;
    website: string;
    appointmentPolicy: string;
    notes: string;
    businessHours: BusinessHour[];
  };
  assistant: {
    assistantDisplayName: string;
    welcomeMessage: string;
    systemPrompt: string;
    language: string;
    tone: string;
    openAiAssistantId: string;
    openAiModel: string;
  };
  integrations: Record<
    IntegrationProvider,
    {
      provider: IntegrationProvider;
      enabled: boolean;
      baseUrl: string;
      accountId: string;
      config: Record<string, string>;
      maskedSecrets: Record<string, string>;
      secrets: Record<string, string>;
      lastTestStatus: string | null;
      lastTestMessage: string | null;
      lastTestedAt: string | null;
    }
  >;
};

type NoticeState = {
  tone: "success" | "error" | "info";
  title: string;
  message: string;
} | null;

const DEFAULT_HOUR: BusinessHour = { label: "", value: "" };
const VISIBLE_INTEGRATIONS = ["OPENAI", "META_WHATSAPP", "TWILIO_WHATSAPP"] as const;

const PROVIDER_META: Record<IntegrationProvider, { title: string; description: string }> = {
  OPENAI: {
    title: "OpenAI",
    description: "API key del assistant y validación del assistantId usado por el negocio.",
  },
  META_WHATSAPP: {
    title: "Meta WhatsApp",
    description: "Access token y Phone Number ID para cuentas conectadas con Meta.",
  },
  TWILIO_WHATSAPP: {
    title: "Twilio WhatsApp",
    description: "Account SID, Auth Token y número origen para respuestas salientes.",
  },
  SMTP: {
    title: "SMTP",
    description: "Reservado para correo; todavía no tiene prueba automática implementada.",
  },
};

function createDefaultAssistant(assistant?: AssistantSettings) {
  return {
    assistantDisplayName: assistant?.assistantDisplayName ?? "",
    welcomeMessage: assistant?.welcomeMessage ?? "",
    systemPrompt: assistant?.systemPrompt ?? "",
    language: assistant?.language ?? "es",
    tone: assistant?.tone ?? "professional_friendly",
    openAiAssistantId: assistant?.openAiAssistantId ?? "",
    openAiModel: assistant?.openAiModel ?? "gpt-4.1-mini",
  };
}

function createDefaultIntegrations(integrations: BusinessIntegration[] = []): BusinessSettingsForm["integrations"] {
  const base: BusinessSettingsForm["integrations"] = {
    OPENAI: {
      provider: "OPENAI",
      enabled: false,
      baseUrl: "",
      accountId: "",
      config: {},
      maskedSecrets: {},
      secrets: {},
      lastTestStatus: null,
      lastTestMessage: null,
      lastTestedAt: null,
    },
    META_WHATSAPP: {
      provider: "META_WHATSAPP",
      enabled: false,
      baseUrl: "",
      accountId: "",
      config: {},
      maskedSecrets: {},
      secrets: {},
      lastTestStatus: null,
      lastTestMessage: null,
      lastTestedAt: null,
    },
    TWILIO_WHATSAPP: {
      provider: "TWILIO_WHATSAPP",
      enabled: false,
      baseUrl: "",
      accountId: "",
      config: {},
      maskedSecrets: {},
      secrets: {},
      lastTestStatus: null,
      lastTestMessage: null,
      lastTestedAt: null,
    },
    SMTP: {
      provider: "SMTP",
      enabled: false,
      baseUrl: "",
      accountId: "",
      config: {},
      maskedSecrets: {},
      secrets: {},
      lastTestStatus: null,
      lastTestMessage: null,
      lastTestedAt: null,
    },
  };

  integrations.forEach((integration) => {
    base[integration.provider] = {
      provider: integration.provider,
      enabled: integration.enabled,
      baseUrl: integration.baseUrl ?? "",
      accountId: integration.accountId ?? "",
      config: Object.fromEntries(Object.entries(integration.config ?? {}).map(([key, value]) => [key, String(value ?? "")])),
      maskedSecrets: integration.maskedSecrets ?? {},
      secrets: {},
      lastTestStatus: integration.lastTestStatus ?? null,
      lastTestMessage: integration.lastTestMessage ?? null,
      lastTestedAt: integration.lastTestedAt ?? null,
    };
  });

  return base;
}

function buildFormState(settings?: BusinessSettingsResponse): BusinessSettingsForm {
  return {
    profile: {
      name: settings?.profile.name ?? "",
      legalName: settings?.profile.legalName ?? "",
      displayName: settings?.profile.displayName ?? "",
      timezone: settings?.profile.timezone ?? "America/Mexico_City",
      phone: settings?.profile.phone ?? "",
      email: settings?.profile.email ?? "",
      address: settings?.profile.address ?? "",
      website: settings?.profile.website ?? "",
      appointmentPolicy: settings?.profile.appointmentPolicy ?? "",
      notes: settings?.profile.notes ?? "",
      businessHours: settings?.profile.businessHours?.length ? settings.profile.businessHours : [{ ...DEFAULT_HOUR }],
    },
    assistant: createDefaultAssistant(settings?.assistant),
    integrations: createDefaultIntegrations(settings?.integrations),
  };
}

function buildPayloadFromForm(form: BusinessSettingsForm): BusinessSettingsUpdatePayload {
  return {
    profile: {
      name: form.profile.name.trim(),
      legalName: form.profile.legalName.trim() || null,
      displayName: form.profile.displayName.trim() || null,
      timezone: form.profile.timezone.trim(),
      contactPhone: form.profile.phone.trim() || null,
      contactEmail: form.profile.email.trim() || null,
      address: form.profile.address.trim() || null,
      website: form.profile.website.trim() || null,
      appointmentPolicy: form.profile.appointmentPolicy.trim() || null,
      notes: form.profile.notes.trim() || null,
      businessHours: form.profile.businessHours.filter((item) => item.label.trim().length > 0 || item.value.trim().length > 0),
    },
    assistant: {
      assistantDisplayName: form.assistant.assistantDisplayName.trim() || null,
      welcomeMessage: form.assistant.welcomeMessage.trim() || null,
      systemPrompt: form.assistant.systemPrompt.trim() || null,
      language: form.assistant.language,
      tone: form.assistant.tone,
      openAiAssistantId: form.assistant.openAiAssistantId.trim() || null,
      openAiModel: form.assistant.openAiModel.trim() || null,
    },
    integrations: VISIBLE_INTEGRATIONS.map((provider) => {
      const integration = form.integrations[provider];
      return {
        provider,
        enabled: integration.enabled,
        baseUrl: integration.baseUrl.trim() || null,
        accountId: integration.accountId.trim() || null,
        config: Object.fromEntries(
          Object.entries(integration.config).filter(([, value]) => value.trim().length > 0).map(([key, value]) => [key, value.trim()]),
        ),
        secrets: Object.fromEntries(
          Object.entries(integration.secrets).filter(([, value]) => value.trim().length > 0).map(([key, value]) => [key, value.trim()]),
        ),
      };
    }),
  };
}

function getIntegrationSecretKey(provider: IntegrationProvider): "apiKey" | "accessToken" | "authToken" {
  if (provider === "OPENAI") return "apiKey";
  if (provider === "META_WHATSAPP") return "accessToken";
  return "authToken";
}

function getIntegrationPrimaryFieldLabel(provider: IntegrationProvider) {
  if (provider === "META_WHATSAPP") return "Phone Number ID";
  if (provider === "TWILIO_WHATSAPP") return "Account SID";
  return "Account / Resource ID";
}

function getIntegrationPlaceholder(provider: IntegrationProvider) {
  return provider === "OPENAI" ? "Opcional" : "Requerido para pruebas";
}

function getNoticeClasses(tone: "success" | "error" | "info") {
  if (tone === "success") {
    return "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-100";
  }

  if (tone === "error") {
    return "border-red-200 bg-red-50 text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-100";
  }

  return "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-100";
}

function formatDateTime(value?: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleString();
}

export function BusinessPage() {
  const {
    businessSettings,
    businessSettingsQuery,
    saveSettings,
    saveSettingsMutation,
    testIntegration,
    testIntegrationMutation,
    syncAssistant,
    syncAssistantMutation,
  } = useBusiness();

  const [form, setForm] = useState<BusinessSettingsForm>(() => buildFormState());
  const [activeTab, setActiveTab] = useState("profile");
  const [saveNotice, setSaveNotice] = useState<NoticeState>(null);
  const [testFeedback, setTestFeedback] = useState<Partial<Record<IntegrationProvider, NoticeState>>>({});
  const [testingProvider, setTestingProvider] = useState<IntegrationProvider | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!businessSettings) return;
    setForm(buildFormState(businessSettings));
    setSaveNotice(null);
  }, [businessSettings]);

  const baselineForm = useMemo(() => buildFormState(businessSettings), [businessSettings]);
  const currentPayload = useMemo(() => buildPayloadFromForm(form), [form]);
  const baselinePayload = useMemo(() => buildPayloadFromForm(baselineForm), [baselineForm]);
  const hasUnsavedChanges = JSON.stringify(currentPayload) !== JSON.stringify(baselinePayload);

  const profileDirty = JSON.stringify(currentPayload.profile) !== JSON.stringify(baselinePayload.profile);
  const assistantDirty = JSON.stringify(currentPayload.assistant) !== JSON.stringify(baselinePayload.assistant);
  const integrationsDirty = JSON.stringify(currentPayload.integrations) !== JSON.stringify(baselinePayload.integrations);
  const pendingSectionCount = [profileDirty, assistantDirty, integrationsDirty].filter(Boolean).length;
  const pendingSecretsCount = Object.values(form.integrations).reduce(
    (count, integration) => count + Object.values(integration.secrets).filter((value) => value.trim().length > 0).length,
    0,
  );

  const updateProfileField = (field: keyof BusinessSettingsForm["profile"], value: string) => {
    setForm((current) => ({
      ...current,
      profile: {
        ...current.profile,
        [field]: value,
      },
    }));
  };

  const updateAssistantField = (field: keyof BusinessSettingsForm["assistant"], value: string) => {
    setForm((current) => ({
      ...current,
      assistant: {
        ...current.assistant,
        [field]: value,
      },
    }));
  };

  const updateIntegrationField = (provider: IntegrationProvider, field: "enabled" | "baseUrl" | "accountId", value: string | boolean) => {
    setForm((current) => ({
      ...current,
      integrations: {
        ...current.integrations,
        [provider]: {
          ...current.integrations[provider],
          [field]: value,
        },
      },
    }));
  };

  const updateIntegrationConfigField = (provider: IntegrationProvider, key: string, value: string) => {
    setForm((current) => ({
      ...current,
      integrations: {
        ...current.integrations,
        [provider]: {
          ...current.integrations[provider],
          config: {
            ...current.integrations[provider].config,
            [key]: value,
          },
        },
      },
    }));
  };

  const updateIntegrationSecretField = (provider: IntegrationProvider, key: string, value: string) => {
    setForm((current) => ({
      ...current,
      integrations: {
        ...current.integrations,
        [provider]: {
          ...current.integrations[provider],
          secrets: {
            ...current.integrations[provider].secrets,
            [key]: value,
          },
        },
      },
    }));
  };

  const updateHour = (index: number, field: keyof BusinessHour, value: string) => {
    setForm((current) => ({
      ...current,
      profile: {
        ...current.profile,
        businessHours: current.profile.businessHours.map((item, itemIndex) =>
          itemIndex === index ? { ...item, [field]: value } : item,
        ),
      },
    }));
  };

  const addHour = () => {
    setForm((current) => ({
      ...current,
      profile: {
        ...current.profile,
        businessHours: [...current.profile.businessHours, { ...DEFAULT_HOUR }],
      },
    }));
  };

  const removeHour = (index: number) => {
    setForm((current) => {
      const nextHours = current.profile.businessHours.filter((_, itemIndex) => itemIndex !== index);
      return {
        ...current,
        profile: {
          ...current.profile,
          businessHours: nextHours.length ? nextHours : [{ ...DEFAULT_HOUR }],
        },
      };
    });
  };

  const resetForm = () => {
    setForm(buildFormState(businessSettings));
    setSaveNotice({
      tone: "info",
      title: "Cambios descartados",
      message: "La pantalla volvió al último estado guardado del negocio.",
    });
    setTestFeedback({});
  };

  const handleSave = async () => {
    setSaveNotice(null);

    try {
      await saveSettings(currentPayload);
      setLastSavedAt(new Date().toISOString());
      setSaveNotice({
        tone: "success",
        title: "Configuración guardada",
        message: "Los cambios del negocio, assistant e integraciones ya quedaron persistidos. Lo dinámico del assistant se aplicará en los siguientes mensajes.",
      });
      setTestFeedback({});
      setForm((current) => {
        const cleared = structuredClone(current);
        Object.values(cleared.integrations).forEach((integration) => {
          integration.secrets = {};
        });
        return cleared;
      });
    } catch (error) {
      setSaveNotice({
        tone: "error",
        title: "No pude guardar la configuración",
        message: error instanceof Error ? error.message : "Ocurrió un error inesperado al guardar.",
      });
    }
  };

  const handleSyncAssistant = async () => {
    if (hasUnsavedChanges) {
      setSaveNotice({
        tone: "info",
        title: "Guarda antes de sincronizar",
        message: "Primero guarda los cambios pendientes; el sync usa la configuración persistida del negocio para actualizar el assistant real en OpenAI.",
      });
      return;
    }

    setSaveNotice({
      tone: "info",
      title: "Sincronizando assistant",
      message: "Actualizando nombre, modelo e instrucciones base del assistant real en OpenAI...",
    });

    try {
      const result = await syncAssistant(undefined);
      setLastSyncedAt(result.syncedAt);
      setSaveNotice({
        tone: "success",
        title: result.created ? "Assistant creado y sincronizado" : "Assistant sincronizado",
        message: `OpenAI ya quedó alineado con esta configuración. Assistant ID: ${result.assistantId}`,
      });
    } catch (error) {
      setSaveNotice({
        tone: "error",
        title: "No pude sincronizar el assistant",
        message: error instanceof Error ? error.message : "Ocurrió un error inesperado durante la sincronización.",
      });
    }
  };

  const handleTestIntegration = async (provider: IntegrationProvider) => {
    const integration = form.integrations[provider];
    const payload: IntegrationTestPayload = {
      provider,
      enabled: integration.enabled,
      baseUrl: integration.baseUrl.trim() || null,
      accountId: integration.accountId.trim() || null,
      config: Object.fromEntries(
        Object.entries(integration.config).filter(([, value]) => value.trim().length > 0).map(([key, value]) => [key, value.trim()]),
      ),
      secrets: Object.fromEntries(
        Object.entries(integration.secrets).filter(([, value]) => value.trim().length > 0).map(([key, value]) => [key, value.trim()]),
      ),
      openAiAssistantId: provider === "OPENAI" ? form.assistant.openAiAssistantId.trim() || null : undefined,
    };

    setTestingProvider(provider);
    setTestFeedback((current) => ({
      ...current,
      [provider]: {
        tone: "info",
        title: `Probando ${PROVIDER_META[provider].title}`,
        message: "Validando credenciales y conectividad...",
      },
    }));

    try {
      const result = await testIntegration({ provider, payload });
      setTestFeedback((current) => ({
        ...current,
        [provider]: {
          tone: result.ok ? "success" : "error",
          title: result.ok ? "Conexión exitosa" : "Conexión fallida",
          message: result.message,
        },
      }));
    } catch (error) {
      setTestFeedback((current) => ({
        ...current,
        [provider]: {
          tone: "error",
          title: "No pude probar la conexión",
          message: error instanceof Error ? error.message : "Ocurrió un error inesperado durante la prueba.",
        },
      }));
    } finally {
      setTestingProvider(null);
    }
  };

  if (businessSettingsQuery.isLoading && !businessSettings) {
    return (
      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardContent className="flex min-h-52 items-center justify-center">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Cargando configuración del negocio...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardHeader className="gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="space-y-2">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Building2 className="size-5" />
                Configuración del negocio
              </CardTitle>
              <CardDescription>
                Centraliza identidad, comportamiento del assistant e integraciones para que este panel funcione como template reusable por negocio.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${hasUnsavedChanges ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-100" : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-100"}`}>
                {hasUnsavedChanges ? <Clock3 className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
                {hasUnsavedChanges ? `${pendingSectionCount} sección(es) con cambios pendientes` : "Sin cambios pendientes"}
              </span>

              {pendingSecretsCount > 0 ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-100">
                  <ShieldCheck className="size-3.5" />
                  {pendingSecretsCount} secreto(s) nuevos listos para guardarse
                </span>
              ) : null}

              {(lastSavedAt || !hasUnsavedChanges) ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/35 px-3 py-1 text-muted-foreground">
                  Último guardado: {formatDateTime(lastSavedAt) || formatDateTime(businessSettingsQuery.dataUpdatedAt ? new Date(businessSettingsQuery.dataUpdatedAt).toISOString() : null) || "recién cargado"}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-lg border border-border bg-muted/35 px-3 py-2 text-xs text-muted-foreground">
              API base URL: <span className="font-medium text-foreground">{env.apiBaseUrl}</span>
            </div>
            <Button variant="outline" onClick={resetForm} disabled={!hasUnsavedChanges || saveSettingsMutation.isPending} className="gap-2">
              <RotateCcw className="size-4" />
              Revertir
            </Button>
            <Button onClick={handleSave} disabled={!hasUnsavedChanges || saveSettingsMutation.isPending} className="gap-2">
              {saveSettingsMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Guardar configuración
            </Button>
          </div>
        </CardHeader>
      </Card>

      {saveNotice ? (
        <div className={`rounded-xl border px-4 py-3 text-sm shadow-sm ${getNoticeClasses(saveNotice.tone)}`}>
          <div className="flex items-start gap-3">
            {saveNotice.tone === "success" ? <CheckCircle2 className="mt-0.5 size-4" /> : saveNotice.tone === "error" ? <CircleAlert className="mt-0.5 size-4" /> : <Sparkles className="mt-0.5 size-4" />}
            <div>
              <p className="font-medium">{saveNotice.title}</p>
              <p className="mt-1 opacity-90">{saveNotice.message}</p>
            </div>
          </div>
        </div>
      ) : null}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList variant="line" className="w-full justify-start overflow-x-auto rounded-none border-b bg-transparent p-0">
          <TabsTrigger value="profile" className="px-4 py-2">
            Perfil del negocio {profileDirty ? <span className="ml-2 text-[11px] text-amber-600">•</span> : null}
          </TabsTrigger>
          <TabsTrigger value="assistant" className="px-4 py-2">
            Assistant {assistantDirty ? <span className="ml-2 text-[11px] text-amber-600">•</span> : null}
          </TabsTrigger>
          <TabsTrigger value="integrations" className="px-4 py-2">
            Integraciones y keys {integrationsDirty ? <span className="ml-2 text-[11px] text-amber-600">•</span> : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="pt-4">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.9fr]">
            <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
              <CardHeader>
                <CardTitle className="text-base">Identidad y contacto</CardTitle>
                <CardDescription>Lo que define al negocio y lo que el assistant debe reconocer como identidad principal.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">Nombre principal del negocio</label>
                  <Input value={form.profile.name} onChange={(event) => updateProfileField("name", event.target.value)} placeholder="Ej. Clínica Dental Roma" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Nombre legal</label>
                  <Input value={form.profile.legalName} onChange={(event) => updateProfileField("legalName", event.target.value)} placeholder="Razón social" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Nombre visible para saludos</label>
                  <Input value={form.profile.displayName} onChange={(event) => updateProfileField("displayName", event.target.value)} placeholder="Si lo dejas vacío, usa el nombre principal" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Timezone</label>
                  <Input value={form.profile.timezone} onChange={(event) => updateProfileField("timezone", event.target.value)} placeholder="America/Mexico_City" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Teléfono</label>
                  <Input value={form.profile.phone} onChange={(event) => updateProfileField("phone", event.target.value)} placeholder="+52 55..." />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email</label>
                  <Input value={form.profile.email} onChange={(event) => updateProfileField("email", event.target.value)} placeholder="contacto@negocio.com" />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">Dirección</label>
                  <Input value={form.profile.address} onChange={(event) => updateProfileField("address", event.target.value)} placeholder="Calle, número, colonia, ciudad" />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">Sitio web</label>
                  <Input value={form.profile.website} onChange={(event) => updateProfileField("website", event.target.value)} placeholder="https://..." />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-5">
              <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
                <CardHeader>
                  <CardTitle className="text-base">Horario de atención</CardTitle>
                  <CardDescription>Guarda reglas visibles para el equipo y para el assistant.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {form.profile.businessHours.map((hour, index) => (
                    <div key={`hour-${index}`} className="grid grid-cols-1 gap-3 rounded-xl border p-3 md:grid-cols-[1fr_1fr_auto]">
                      <Input value={hour.label} onChange={(event) => updateHour(index, "label", event.target.value)} placeholder="Ej. Lunes a Viernes" />
                      <Input value={hour.value} onChange={(event) => updateHour(index, "value", event.target.value)} placeholder="Ej. 9:00 AM - 6:00 PM" />
                      <Button variant="outline" size="icon-sm" onClick={() => removeHour(index)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))}

                  <Button variant="outline" size="sm" className="gap-2" onClick={addHour}>
                    <Plus className="size-4" />
                    Agregar horario
                  </Button>
                </CardContent>
              </Card>

              <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
                <CardHeader>
                  <CardTitle className="text-base">Políticas y notas internas</CardTitle>
                  <CardDescription>Útil para reglas de agendado, observaciones y contexto operativo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Política de citas</label>
                    <Textarea value={form.profile.appointmentPolicy} onChange={(event) => updateProfileField("appointmentPolicy", event.target.value)} placeholder="Reglas de anticipación, cancelación, tolerancias, etc." className="min-h-28" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Notas internas</label>
                    <Textarea value={form.profile.notes} onChange={(event) => updateProfileField("notes", event.target.value)} placeholder="Contexto extra para operadores y configuración futura." className="min-h-28" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="assistant" className="pt-4">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
            <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot className="size-4" />
                  Configuración del assistant
                </CardTitle>
                <CardDescription>Define cómo se presenta, cómo saluda y qué instrucciones extras debe respetar.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Nombre del assistant</label>
                  <Input value={form.assistant.assistantDisplayName} onChange={(event) => updateAssistantField("assistantDisplayName", event.target.value)} placeholder="Ej. Sofía" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Assistant ID de OpenAI</label>
                  <Input value={form.assistant.openAiAssistantId} onChange={(event) => updateAssistantField("openAiAssistantId", event.target.value)} placeholder="asst_..." />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Idioma por defecto</label>
                  <Select value={form.assistant.language} onValueChange={(value) => updateAssistantField("language", value ?? "es")}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Idioma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Tono</label>
                  <Select value={form.assistant.tone} onValueChange={(value) => updateAssistantField("tone", value ?? "professional_friendly")}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Tono" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional_friendly">Profesional cercano</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="warm">Cálido</SelectItem>
                      <SelectItem value="concise">Conciso</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">Mensaje base de bienvenida</label>
                  <Textarea value={form.assistant.welcomeMessage} onChange={(event) => updateAssistantField("welcomeMessage", event.target.value)} placeholder="Ej. Hola, gracias por comunicarte a Clínica Dental Roma. ¿En qué puedo ayudarte hoy?" className="min-h-24" />
                  <p className="text-xs text-muted-foreground">Este texto sí se manda al runtime y se usa como base del saludo en los siguientes mensajes.</p>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">Prompt / instrucciones del negocio</label>
                  <Textarea value={form.assistant.systemPrompt} onChange={(event) => updateAssistantField("systemPrompt", event.target.value)} placeholder="Instrucciones específicas del negocio, estilo de respuesta, restricciones o políticas adicionales." className="min-h-40" />
                  <p className="text-xs text-muted-foreground">Este bloque también se aplica en runtime. Úsalo para reglas del negocio, no para cambiar restricciones técnicas internas.</p>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-5">
              <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
                <CardHeader>
                  <CardTitle className="text-base">Cómo funciona hoy el prompt</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-100">
                    <p className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="size-4" />
                      Sí se actualiza desde el panel
                    </p>
                    <p className="mt-2 opacity-90">
                      El backend manda en cada conversación el nombre visible del negocio, idioma, tono, welcome message y prompt personalizado. Eso se aplica en los siguientes mensajes después de guardar.
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-100">
                    <p className="flex items-center gap-2 font-medium">
                      <CircleAlert className="size-4" />
                      Aún existe una base técnica hardcodeada en backend
                    </p>
                    <p className="mt-2 opacity-90">
                      La lógica base del assistant sigue definida en el bootstrap del backend. El panel controla la capa dinámica del negocio, pero todavía no reemplaza por completo la plantilla base del assistant de OpenAI.
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Modelo sugerido</label>
                    <Input value={form.assistant.openAiModel} onChange={(event) => updateAssistantField("openAiModel", event.target.value)} placeholder="gpt-4.1-mini" />
                    <p className="text-xs text-muted-foreground">Este valor se usa en runtime y también se aplica al hacer sync del assistant real.</p>
                  </div>

                  <div className="space-y-3 rounded-xl border bg-muted/30 p-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">Sync del assistant real</p>
                      <p className="text-xs text-muted-foreground">
                        Esto empuja nombre, modelo e instrucciones base hacia el assistant de OpenAI. Si hay cambios sin guardar, primero te pedirá guardarlos.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {form.assistant.openAiAssistantId ? (
                        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1">
                          Assistant ID local: {form.assistant.openAiAssistantId}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-100">
                          Aún no hay assistant ID persistido; el sync puede crear uno nuevo.
                        </span>
                      )}

                      {lastSyncedAt ? (
                        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1">
                          Último sync: {formatDateTime(lastSyncedAt)}
                        </span>
                      ) : null}
                    </div>

                    <Button onClick={handleSyncAssistant} disabled={syncAssistantMutation.isPending || saveSettingsMutation.isPending} className="gap-2">
                      {syncAssistantMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                      Sync assistant en OpenAI
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquareText className="size-4" />
                    Preview conceptual del saludo
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="rounded-lg border bg-muted/35 p-3 text-foreground">
                    {form.assistant.welcomeMessage || `Hola, gracias por comunicarte a ${form.profile.displayName || form.profile.name || "tu negocio"}. ¿En qué puedo ayudarte hoy?`}
                  </p>
                  <div className="grid grid-cols-1 gap-2 text-xs text-muted-foreground">
                    <p><span className="font-medium text-foreground">Negocio visible:</span> {form.profile.displayName || form.profile.name || "Sin definir"}</p>
                    <p><span className="font-medium text-foreground">Assistant:</span> {form.assistant.assistantDisplayName || "Sin nombre explícito"}</p>
                    <p><span className="font-medium text-foreground">Idioma:</span> {form.assistant.language === "es" ? "Español" : "English"}</p>
                    <p><span className="font-medium text-foreground">Tono:</span> {form.assistant.tone}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="pt-4">
          <div className="grid grid-cols-1 gap-5">
            {VISIBLE_INTEGRATIONS.map((provider) => {
              const integration = form.integrations[provider];
              const notice = testFeedback[provider];
              const secretKey = getIntegrationSecretKey(provider);
              const hasDraftSecret = (integration.secrets[secretKey] ?? "").trim().length > 0;

              return (
                <Card key={provider} className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
                  <CardHeader className="gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2">
                      <div>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <KeyRound className="size-4" />
                          {PROVIDER_META[provider].title}
                        </CardTitle>
                        <CardDescription>{PROVIDER_META[provider].description}</CardDescription>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${integration.enabled ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-100" : "border-border bg-muted/35 text-muted-foreground"}`}>
                          {integration.enabled ? <CheckCircle2 className="size-3.5" /> : <Clock3 className="size-3.5" />}
                          {integration.enabled ? "Provider habilitado" : "Provider deshabilitado"}
                        </span>

                        {hasDraftSecret ? (
                          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/40 dark:text-sky-100">
                            <ShieldCheck className="size-3.5" />
                            Nuevo secreto listo para guardarse
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant={integration.enabled ? "default" : "outline"} size="sm" onClick={() => updateIntegrationField(provider, "enabled", !integration.enabled)}>
                        {integration.enabled ? "Habilitado" : "Deshabilitado"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => handleTestIntegration(provider)}
                        disabled={Boolean(testingProvider) || testIntegrationMutation.isPending}
                      >
                        {testingProvider === provider ? <Loader2 className="size-4 animate-spin" /> : <TestTube2 className="size-4" />}
                        Probar conexión
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr]">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Base URL</label>
                      <Input value={integration.baseUrl} onChange={(event) => updateIntegrationField(provider, "baseUrl", event.target.value)} placeholder="Opcional, si el provider usa default puedes dejarlo vacío" />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">{getIntegrationPrimaryFieldLabel(provider)}</label>
                      <Input value={integration.accountId} onChange={(event) => updateIntegrationField(provider, "accountId", event.target.value)} placeholder={getIntegrationPlaceholder(provider)} />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Secret principal</label>
                      <Input
                        type="password"
                        value={integration.secrets[secretKey] ?? ""}
                        onChange={(event) => updateIntegrationSecretField(provider, secretKey, event.target.value)}
                        placeholder={integration.maskedSecrets[secretKey] || "Nuevo secreto"}
                      />
                      <p className="text-xs text-muted-foreground">Déjalo vacío si quieres conservar el valor ya guardado. Se mostrará enmascarado al volver a cargar.</p>
                    </div>

                    {provider === "TWILIO_WHATSAPP" ? (
                      <div className="space-y-2 md:col-span-2 xl:col-span-1">
                        <label className="text-sm font-medium text-foreground">Número origen</label>
                        <Input value={integration.config.fromNumber ?? ""} onChange={(event) => updateIntegrationConfigField(provider, "fromNumber", event.target.value)} placeholder="whatsapp:+14155238886" />
                      </div>
                    ) : null}

                    <div className="md:col-span-2 xl:col-span-3">
                      <div className="rounded-xl border bg-muted/30 p-4 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
                            <ShieldCheck className="size-3.5" />
                            Último estado: {integration.lastTestStatus || "sin prueba"}
                          </span>
                          {integration.lastTestedAt ? (
                            <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
                              Última prueba: {formatDateTime(integration.lastTestedAt)}
                            </span>
                          ) : null}
                        </div>

                        {notice ? (
                          <div className={`mt-3 rounded-lg border px-3 py-2 ${getNoticeClasses(notice.tone)}`}>
                            <p className="font-medium">{notice.title}</p>
                            <p className="mt-1 text-sm opacity-90">{notice.message}</p>
                          </div>
                        ) : integration.lastTestMessage ? (
                          <p className="mt-3 text-sm text-foreground">{integration.lastTestMessage}</p>
                        ) : (
                          <p className="mt-3 text-sm text-muted-foreground">Puedes probar la conexión antes de guardar o después; si metiste una secret nueva, la prueba usa ese draft.</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <Card className="shadow-[0_24px_60px_-35px_rgba(18,28,51,0.28)]">
        <CardContent className="flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <Globe className="mt-0.5 size-4" />
            <p>
              Todo esto ya está pensado para que mañana cambies de negocio sin reescribir medio sistema: perfil, prompt y credenciales viven en configuración del negocio.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={resetForm} disabled={!hasUnsavedChanges || saveSettingsMutation.isPending} className="gap-2 self-start md:self-auto">
              <RotateCcw className="size-4" />
              Revertir
            </Button>
            <Button onClick={handleSave} disabled={!hasUnsavedChanges || saveSettingsMutation.isPending} className="gap-2 self-start md:self-auto">
              {saveSettingsMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Guardar todo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
