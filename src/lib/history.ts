import type { ReportPayload } from "@/types/history";

const STATUS_LABELS: Record<string, string> = {
  completed: "مكتمل",
  queued: "قيد الانتظار",
  pending: "قيد المعالجة",
};

export const DEFAULT_HISTORY_STATUS = "completed";

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("ar-MA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

export const normalizeStatusValue = (
  status: string | null | undefined,
): string => {
  const normalized = status?.trim();
  if (!normalized || /^\?+$/.test(normalized)) {
    return DEFAULT_HISTORY_STATUS;
  }

  const lowered = normalized.toLowerCase();
  if (STATUS_LABELS[lowered]) {
    return lowered;
  }

  return normalized;
};

export const getStatusLabel = (status: string | null | undefined): string => {
  const safe = normalizeStatusValue(status);
  if (STATUS_LABELS[safe]) {
    return STATUS_LABELS[safe];
  }
  return safe || STATUS_LABELS[DEFAULT_HISTORY_STATUS];
};

export const isReportPayload = (
  value: unknown,
): value is ReportPayload => {
  return (
    typeof value === "object" &&
    value !== null &&
    "input" in value &&
    "result" in value
  );
};
