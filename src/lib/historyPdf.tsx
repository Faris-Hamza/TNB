"use client";

import React from "react";
import { pdf } from "@react-pdf/renderer";
import { ReportPdf } from "@/components/history/ReportPdf";
import type { HistoryEntry, PrintConfig } from "@/types/history";

const toSafeFileName = (reference: string | undefined) => {
  if (!reference) return "tnb-report.pdf";
  const safe = reference
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return safe ? `tnb-report-${safe}.pdf` : "tnb-report.pdf";
};

export const downloadHistoryPdf = async (
  entry: HistoryEntry,
  printConfig: PrintConfig,
) => {
  const blob = await pdf(
    <ReportPdf entry={entry} printConfig={printConfig} />,
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const fileName = toSafeFileName(entry.reference);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
