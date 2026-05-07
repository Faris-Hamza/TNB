import type { Result } from "@/types/calculator";

export type ReportPayload = {
  input: {
    surface: number;
    startYear: number;
    paymentDate: string;
    defaultZoneName: string;
    excludedYears?: number[];
  };
  result: Result;
};

export type HistoryEntry = {
  id: string;
  reference: string;
  title: string;
  details: string | null;
  status: string;
  createdAt: string;
  payload?: ReportPayload | null;
};

export type PrintConfig = {
  communeName: string;
  provinceName: string;
  serviceName: string;
  address: string;
  phone: string;
  footerNote: string;
};
