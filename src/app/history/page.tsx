"use client";

import { useEffect, useMemo, useState } from "react";
import {
  formatDateTime,
  getStatusLabel,
  isReportPayload,
  normalizeStatusValue,
} from "@/lib/history";
import { downloadHistoryPdf } from "@/lib/historyPdf";
import { formatMoney } from "@/lib/format";
import type { HistoryEntry, PrintConfig } from "@/types/history";

const Spinner = () => (
  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600 align-middle" />
);

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);
  const [printConfig, setPrintConfig] = useState<PrintConfig>({
    communeName: "",
    provinceName: "",
    serviceName: "",
    address: "",
    phone: "",
    footerNote: "",
  });
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [pdfLoadingId, setPdfLoadingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HistoryEntry | null>(null);

  useEffect(() => {
    const loadEntries = async () => {
      try {
        const response = await fetch("/api/history");
        if (response.status === 401) {
          setAuthRequired(true);
          setEntries([]);
          return;
        }

        const data = await response.json();
        const normalizedEntries = (data.entries ?? []).map((entry: HistoryEntry) => ({
          ...entry,
          status: normalizeStatusValue(entry.status),
        }));
        setEntries(normalizedEntries);
      } finally {
        setLoading(false);
      }
    };

    const loadPrintConfig = async () => {
      const response = await fetch("/api/print-config");
      if (response.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      if (data?.config) {
        setPrintConfig({
          communeName: data.config.communeName ?? "",
          provinceName: data.config.provinceName ?? "",
          serviceName: data.config.serviceName ?? "",
          address: data.config.address ?? "",
          phone: data.config.phone ?? "",
          footerNote: data.config.footerNote ?? "",
        });
      }
    };

    void loadEntries();
    void loadPrintConfig();
  }, []);

  const startEdit = (entry: HistoryEntry) => {
    setActionError(null);
    setEditingEntryId(entry.id);
    setEditTitle(entry.title);
    setEditStatus(normalizeStatusValue(entry.status));
  };

  const cancelEdit = () => {
    setEditingEntryId(null);
    setEditTitle("");
    setEditStatus("");
  };

  const saveEdit = async (entry: HistoryEntry) => {
    const nextTitle = editTitle.trim();
    const rawStatus = editStatus.trim();
    const nextStatus = normalizeStatusValue(rawStatus);

    if (!nextTitle || !rawStatus) {
      setActionError("Title and status are required.");
      return;
    }

    setActionError(null);
    setActionLoadingId(entry.id);

    try {
      const response = await fetch(
        `/api/history/${encodeURIComponent(entry.reference)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: nextTitle, status: nextStatus }),
        },
      );

      if (response.status === 401) {
        setActionError("Please sign in again.");
        return;
      }

      if (!response.ok) {
        setActionError("Unable to update the record.");
        return;
      }

      const data = (await response.json()) as { entry?: HistoryEntry };
      const updatedEntry = data.entry
        ? { ...data.entry, status: normalizeStatusValue(data.entry.status) }
        : { ...entry, title: nextTitle, status: nextStatus };

      setEntries((prev) =>
        prev.map((item) => (item.id === entry.id ? updatedEntry : item)),
      );

      if (selectedEntry?.id === entry.id) {
        setSelectedEntry(updatedEntry);
      }

      cancelEdit();
    } catch {
      setActionError("Unable to update the record.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const deleteEntry = async (entry: HistoryEntry) => {
    setActionError(null);
    setActionLoadingId(entry.id);

    try {
      const response = await fetch(
        `/api/history/${encodeURIComponent(entry.reference)}`,
        { method: "DELETE" },
      );

      if (response.status === 401) {
        setActionError("Please sign in again.");
        return;
      }

      if (!response.ok) {
        setActionError("Unable to delete the record.");
        return;
      }

      setEntries((prev) => prev.filter((item) => item.id !== entry.id));
      if (selectedEntry?.id === entry.id) {
        setSelectedEntry(null);
      }
      if (editingEntryId === entry.id) {
        cancelEdit();
      }
    } catch {
      setActionError("Unable to delete the record.");
    } finally {
      setActionLoadingId(null);
      setDeleteTarget(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteEntry(deleteTarget);
  };

  const downloadPdf = async (entry: HistoryEntry) => {
    setActionError(null);
    setPdfLoadingId(entry.id);

    try {
      await downloadHistoryPdf(entry, printConfig);
    } catch {
      setActionError("Unable to generate the PDF.");
    } finally {
      setPdfLoadingId(null);
    }
  };


  const hasPrintInfo = useMemo(() => {
    return Object.values(printConfig).some((value) => value.trim().length > 0);
  }, [printConfig]);

  const renderReport = (
    entry: HistoryEntry,
    variant: "page" | "modal" | "print" = "page",
  ) => {
    const payload = isReportPayload(entry.payload) ? entry.payload : null;
    const displayStatus = getStatusLabel(entry.status);
    const currentYear = payload
      ? new Date(payload.input.paymentDate).getFullYear()
      : null;
    const excludedYears = payload?.input.excludedYears ?? [];
    const shadowClass =
      variant === "page" ? "shadow-xl" : "shadow-none";
    const compact = variant === "print";

    return (
      <section
        className={`rounded-2xl border border-slate-200 bg-white/95 p-6 ${shadowClass} ${
          compact ? "print-page" : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">نتيجة الحساب</h2>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-indigo-700">
              المرجع: {entry.reference}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600">
              {displayStatus}
            </span>
          </div>
        </div>
        <div className="mt-2 text-xs text-slate-500">
          {entry.title} • {formatDateTime(entry.createdAt)}
        </div>

        {variant === "print" && hasPrintInfo && (
          <div className="mt-4 grid gap-2 rounded-xl border border-slate-200/70 bg-slate-50 px-4 py-3 text-xs text-slate-600 sm:grid-cols-2">
            {printConfig.communeName && (
              <div>
                <span className="text-slate-500">الجماعة:</span>{" "}
                {printConfig.communeName}
              </div>
            )}
            {printConfig.provinceName && (
              <div>
                <span className="text-slate-500">الإقليم:</span>{" "}
                {printConfig.provinceName}
              </div>
            )}
            {printConfig.serviceName && (
              <div>
                <span className="text-slate-500">المصلحة:</span>{" "}
                {printConfig.serviceName}
              </div>
            )}
            {printConfig.phone && (
              <div>
                <span className="text-slate-500">الهاتف:</span>{" "}
                {printConfig.phone}
              </div>
            )}
            {printConfig.address && (
              <div className="sm:col-span-2">
                <span className="text-slate-500">العنوان:</span>{" "}
                {printConfig.address}
              </div>
            )}
          </div>
        )}

        {payload ? (
          <>
            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900">
              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <span className="text-indigo-700">المساحة:</span>{" "}
                  {payload.input.surface} م²
                </div>
                <div>
                  <span className="text-indigo-700">المنطقة:</span>{" "}
                  {payload.input.defaultZoneName}
                </div>
                {currentYear !== null && (
                  <div>
                    <span className="text-indigo-700">الفترة:</span>{" "}
                    {payload.input.startYear} - {currentYear}
                  </div>
                )}
                {excludedYears.length > 0 && (
                  <div className="sm:col-span-3">
                    <span className="text-indigo-700">سنوات مستثناة:</span>{" "}
                    {excludedYears.join("، ")}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {payload.result.yearlyDetails.map((detail) => (
                <div
                  key={detail.year}
                  className={`rounded-xl border-2 p-4 ${
                    detail.isExempt
                      ? "border-green-200 bg-green-50"
                      : "border-indigo-100 bg-indigo-50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-slate-900">
                      سنة {detail.year}
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      {detail.isExempt && (
                        <span className="rounded-full bg-green-500 px-3 py-1 text-white">
                          معفى أقل من 200 د.م
                        </span>
                      )}
                      {!detail.declarationFiled && (
                        <span className="rounded-full bg-red-500 px-3 py-1 text-white">
                          بدون تصريح
                        </span>
                      )}
                      {!detail.declarationFiled && !detail.declarationDue && (
                        <span className="rounded-full bg-amber-400 px-3 py-1 text-white">
                          تصريح غير مستحق بعد
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2 text-sm text-slate-700 md:grid-cols-2">
                    <div>
                      <span className="text-slate-500">المنطقة:</span>{" "}
                      {detail.zoneName}
                    </div>
                    <div>
                      <span className="text-slate-500">سعر المتر:</span>{" "}
                      {detail.pricePerMeter} د.م/م²
                    </div>
                    <div>
                      <span className="text-slate-500">المبلغ الأساسي:</span>{" "}
                      {formatMoney(detail.base)}
                    </div>
                    {!detail.isExempt && (
                      <>
                        <div>
                          <span className="text-slate-500">عدد الأشهر:</span>{" "}
                          {detail.monthsDiff} شهر
                        </div>
                        <div>
                          <span className="text-slate-500">نسبة الغرامة:</span>{" "}
                          {detail.rate.toFixed(2)}%
                        </div>
                        <div>
                          <span className="text-slate-500">الغرامة:</span>{" "}
                          {formatMoney(detail.penalty)}
                        </div>
                      </>
                    )}
                    {detail.declarationFine > 0 && (
                      <div className="rounded-lg bg-red-100 px-3 py-2 text-xs text-red-700 md:col-span-2">
                        غرامة التصريح: {formatMoney(detail.declarationFine)} (15%
                        ={` ${formatMoney(detail.calculatedDeclarationFine)}`})
                      </div>
                    )}
                    <div className="md:col-span-2 border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
                      المجموع السنوي:{" "}
                      {formatMoney(detail.total + detail.declarationFine)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <span>المبلغ الأساسي</span>
                <span className="font-semibold">
                  {formatMoney(payload.result.totalBase)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>إجمالي الغرامات</span>
                <span className="font-semibold text-orange-600">
                  {formatMoney(payload.result.totalPenalty)}
                </span>
              </div>
              {payload.result.declarationFines > 0 && (
                <div className="flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 text-red-700">
                  <span>غرامات التصريح</span>
                  <span className="font-semibold">
                    {formatMoney(payload.result.declarationFines)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 px-4 py-3 text-lg font-semibold text-white">
                <span>الإجمالي النهائي</span>
                <span>{formatMoney(payload.result.grandTotal)}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {entry.details ?? "لا توجد تفاصيل إضافية لهذا السجل."}
          </div>
        )}

        {variant === "print" && printConfig.footerNote && (
          <div className="mt-6 rounded-xl border border-slate-200/70 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            {printConfig.footerNote}
          </div>
        )}
      </section>
    );
  };

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-6 px-2 sm:px-0 print-hidden">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            السجلات
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            تاريخ العمليات
          </h1>
          <p className="text-sm text-slate-600">
            اطلع على جميع التقارير التي تم حسابها سابقا مع التفاصيل.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="grid grid-cols-1 gap-4 border-b border-slate-200/80 px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 sm:grid-cols-6">
            <span>المرجع</span>
            <span>العنوان</span>
            <span>الحالة</span>
            <span className="sm:col-span-2">التاريخ</span>
            <span>عمليات</span>
          </div>
          <div className="divide-y divide-slate-200/70">
            {loading && (
              <div className="px-6 py-4 text-sm text-slate-500">
                جاري تحميل السجلات...
              </div>

            )}
            {!loading && authRequired && (
              <div className="px-6 py-4 text-sm text-slate-500">
                يجب تسجيل الدخول قبل عرض السجلات.
              </div>
            )}
            {!loading && !authRequired && entries.length === 0 && (
              <div className="px-6 py-4 text-sm text-slate-500">
                لا توجد سجلات بعد.
              </div>
            )}
            {!loading &&
              !authRequired &&
              entries.map((entry) => {
                const isEditing = editingEntryId === entry.id;
                const isBusy = actionLoadingId === entry.id;
                const displayStatus = getStatusLabel(entry.status);

                return (
                  <div
                    key={entry.id}
                    className="grid grid-cols-1 gap-4 px-6 py-4 text-sm text-slate-700 sm:grid-cols-6"
                  >
                    <div className="font-medium text-indigo-700">{entry.reference}</div>
                    <div className="font-medium text-slate-900">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-400 focus:outline-none"
                        />
                      ) : (
                        <>
                          {entry.title}
                          {(entry.details || entry.payload) && (
                            <button
                              type="button"
                              onClick={() => setSelectedEntry(entry)}
                              className="mt-2 block text-xs font-semibold text-indigo-600"
                            >
                              عرض التفاصيل
                            </button>
                          )}
                        </>
                      )}
                    </div>
                    <div className="text-slate-500">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editStatus}
                          onChange={(event) => setEditStatus(event.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-indigo-400 focus:outline-none"
                        />
                      ) : (
                        displayStatus
                      )}
                    </div>
                    <div className="sm:col-span-2">{formatDateTime(entry.createdAt)}</div>
                    <div className="flex items-center flex-wrap gap-2">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveEdit(entry)}
                            disabled={isBusy || !editTitle.trim() || !editStatus.trim()}
                            className="rounded-full bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                          >
                             حفظ                          
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={isBusy}
                            className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
                          >
                            إلغاء
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(entry)}
                            disabled={isBusy}
                            className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(entry)}
                            disabled={isBusy}
                            className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed"
                          >
                            حدف
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
          {actionError && (
            <div className="border-t border-slate-200/80 px-6 py-3 text-sm text-red-600">
              {actionError}
            </div>
          )}
        </section>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-900">تأكيد الحذف</h3>
            <p className="mt-2 text-sm text-slate-600">
              سيتم إخفاء السجل ذو المرجع {" "}
              <span className="font-semibold text-slate-900">
                {deleteTarget.reference}
              </span>{" "}
              من القائمة. هل تريد المتابعة؟
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={confirmDelete}
                disabled={actionLoadingId === deleteTarget.id}
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {actionLoadingId === deleteTarget.id ? (
                  <span className="flex items-center gap-2">
                    <Spinner /> جاري الحذف...
                  </span>
                ) : (
                  "حذف السجل"
                )}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={actionLoadingId === deleteTarget.id}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}


      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 print-hidden"  onClick={() => setSelectedEntry(null)}>
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white p-6" style={{scrollbarWidth: 'none'}}>
            <div className="flex flex-wrap items-center justify-between bg-white gap-3 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  تقرير العملية
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedEntry.reference}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadPdf(selectedEntry)}
                  disabled={pdfLoadingId === selectedEntry.id}
                  className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {pdfLoadingId === selectedEntry.id ? "جارٍ إعداد PDF..." : "تحميل PDF"}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEntry(null)}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  إغلاق
                </button>
              </div>
            </div>
            <div className="mt-3">{renderReport(selectedEntry, "modal")}</div>
          </div>
        </div>
      )}
    </>
  );
}
