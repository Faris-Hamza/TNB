"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import * as XLSX from "xlsx";
import { DEFAULT_PRINT_CONFIG } from "@/constants/print";
import { isValidYear } from "@/lib/calculator";
import type { Zone, ZoneRate } from "@/types/calculator";
import type { PrintConfig } from "@/types/history";
import {
  PRICE_ALIASES,
  START_YEAR_ALIASES,
  ZONE_HEADER_ALIASES,
} from "@/constants/zoneImport";
import { findHeaderIndex, normalizeHeader } from "@/lib/zonesImport";

type RateDraft = {
  startYear: string;
  pricePerMeter: string;
};

export default function SettingsPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [newZoneName, setNewZoneName] = useState("");
  const [zoneEdits, setZoneEdits] = useState<Record<string, string>>({});
  const [rateDrafts, setRateDrafts] = useState<Record<string, RateDraft>>({});
  const [rateEdits, setRateEdits] = useState<Record<string, RateDraft>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [openZones, setOpenZones] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<"zones" | "info">("zones");
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [printConfig, setPrintConfig] =
    useState<PrintConfig>(DEFAULT_PRINT_CONFIG);
  const [printMessage, setPrintMessage] = useState<string | null>(null);

  const loadZones = async () => {
    const response = await fetch("/api/zones");
    if (response.status === 401) {
      setZones([]);
      return;
    }

    const data = await response.json();
    const nextZones = (data.zones ?? []) as Zone[];
    setZones(nextZones);

    setZoneEdits(() => {
      const updates: Record<string, string> = {};
      nextZones.forEach((zone) => {
        updates[zone.id] = zone.name;
      });
      return updates;
    });

    setRateEdits(() => {
      const updates: Record<string, RateDraft> = {};
      nextZones.forEach((zone) => {
        zone.rates.forEach((rate) => {
          updates[rate.id] = {
            startYear: String(rate.startYear),
            pricePerMeter: String(rate.pricePerMeter),
          };
        });
      });
      return updates;
    });
  };

  const loadPrintConfig = async () => {
    const response = await fetch("/api/print-config");
    if (response.status === 401) {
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadZones();
    void loadPrintConfig();
  }, []);

  const createZone = async () => {
    setMessage(null);
    if (!newZoneName.trim()) {
      setMessage("يرجى إدخال اسم المنطقة.");
      return;
    }

    const response = await fetch("/api/zones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newZoneName.trim() }),
    });

    if (response.status === 401) {
      setMessage("يرجى تسجيل الدخول لإدارة المناطق.");
      return;
    }

    if (!response.ok) {
      setMessage("تعذر إنشاء المنطقة.");
      return;
    }

    setNewZoneName("");
    await loadZones();
  };

  const updateZone = async (zoneId: string) => {
    setMessage(null);
    const name = zoneEdits[zoneId]?.trim();
    if (!name) {
      setMessage("يرجى إدخال اسم المنطقة.");
      return;
    }

    const response = await fetch(`/api/zones/${zoneId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    if (response.status === 401) {
      setMessage("يرجى تسجيل الدخول لإدارة المناطق.");
      return;
    }

    if (!response.ok) {
      setMessage("تعذر تعديل اسم المنطقة.");
      return;
    }

    await loadZones();
  };

  const deleteZone = async (zoneId: string) => {
    setMessage(null);
    const response = await fetch(`/api/zones/${zoneId}`, {
      method: "DELETE",
    });

    if (response.status === 401) {
      setMessage("يرجى تسجيل الدخول لإدارة المناطق.");
      return;
    }

    if (!response.ok) {
      setMessage("تعذر حذف المنطقة.");
      return;
    }

    await loadZones();
  };

  const toggleZone = (zoneId: string) => {
    setOpenZones((prev) => ({
      ...prev,
      [zoneId]: !prev[zoneId],
    }));
  };

  const updatePrintField = (field: keyof PrintConfig, value: string) => {
    setPrintConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const savePrintConfig = async () => {
    setPrintMessage(null);
    const response = await fetch("/api/print-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        communeName: printConfig.communeName.trim(),
        provinceName: printConfig.provinceName.trim(),
        serviceName: printConfig.serviceName.trim(),
        address: printConfig.address.trim(),
        phone: printConfig.phone.trim(),
        footerNote: printConfig.footerNote.trim(),
      }),
    });

    if (response.status === 401) {
      setPrintMessage("يجب تسجيل الدخول قبل الحفظ.");
      return;
    }

    if (!response.ok) {
      setPrintMessage("تعذر حفظ معلومات الطباعة.");
      return;
    }

    setPrintMessage("تم حفظ معلومات الطباعة.");
  };

  const downloadTemplate = () => {
    const rows = [
      ["ZoneName", "StartYear", "PricePerMeter"],
      ["المنطقة أ", 2020, 4],
      ["المنطقة أ", 2024, 5],
      ["المنطقة ب", 2020, 3],
    ];

    const sheet = XLSX.utils.aoa_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Zones");

    const data = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tnb-zones-template.xlsx";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setImportMessage(null);
    setIsImporting(true);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        setImportMessage("لم يتم العثور على ورقة بيانات.");
        return;
      }

      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: "",
      }) as unknown[][];

      if (rows.length === 0) {
        setImportMessage("الملف فارغ.");
        return;
      }

      const headers = rows[0] ?? [];
      const zoneIndex = findHeaderIndex(headers, ZONE_HEADER_ALIASES);
      const startYearIndex = findHeaderIndex(headers, START_YEAR_ALIASES);
      const priceIndex = findHeaderIndex(headers, PRICE_ALIASES);

      const useFallback =
        zoneIndex === -1 || startYearIndex === -1 || priceIndex === -1;

      const parsedRows: Array<{
        zoneName: string;
        startYear: number;
        pricePerMeter: number;
        rowIndex: number;
      }> = [];
      const errors: string[] = [];

      for (let i = 1; i < rows.length; i += 1) {
        const row = rows[i] ?? [];
        const zoneName = String(
          row[useFallback ? 0 : zoneIndex] ?? "",
        ).trim();
        if (!zoneName) {
          continue;
        }

        const startYear = Number(row[useFallback ? 1 : startYearIndex]);
        const pricePerMeter = Number(row[useFallback ? 2 : priceIndex]);

        if (!isValidYear(startYear)) {
          errors.push(`السطر ${i + 1}: سنة غير صالحة.`);
          continue;
        }
        if (!Number.isFinite(pricePerMeter) || pricePerMeter <= 0) {
          errors.push(`السطر ${i + 1}: سعر غير صالح.`);
          continue;
        }

        parsedRows.push({
          zoneName,
          startYear,
          pricePerMeter,
          rowIndex: i + 1,
        });
      }

      if (parsedRows.length === 0) {
        setImportMessage(errors[0] ?? "لا توجد بيانات قابلة للاستيراد.");
        return;
      }

      const zoneMap = new Map(
        zones.map((zone) => [zone.name.trim().toLowerCase(), { ...zone }]),
      );

      let createdZones = 0;
      let createdRates = 0;
      let updatedRates = 0;

      for (const row of parsedRows) {
        const key = row.zoneName.trim().toLowerCase();
        let zone = zoneMap.get(key);

        if (!zone) {
          const response = await fetch("/api/zones", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: row.zoneName }),
          });

          if (response.status === 401) {
            setImportMessage("يجب تسجيل الدخول قبل الاستيراد.");
            return;
          }

          if (!response.ok) {
            errors.push(`السطر ${row.rowIndex}: تعذر إنشاء المنطقة.`);
            continue;
          }

          const created = (await response.json()) as Zone;
          zone = { ...created, rates: [] };
          zoneMap.set(key, zone);
          createdZones += 1;
        }

        const existingRate = zone.rates.find(
          (rate) => rate.startYear === row.startYear,
        );

        if (existingRate) {
          const response = await fetch(
            `/api/zones/${zone.id}/rates/${existingRate.id}`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ pricePerMeter: row.pricePerMeter }),
            },
          );

          if (response.ok) {
            existingRate.pricePerMeter = row.pricePerMeter;
            updatedRates += 1;
          } else {
            errors.push(`السطر ${row.rowIndex}: تعذر تحديث السعر.`);
          }
        } else {
          const response = await fetch(`/api/zones/${zone.id}/rates`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              startYear: row.startYear,
              pricePerMeter: row.pricePerMeter,
            }),
          });

          if (response.ok) {
            const createdRate = (await response.json()) as ZoneRate;
            zone.rates.push(createdRate);
            createdRates += 1;
          } else {
            errors.push(`السطر ${row.rowIndex}: تعذر إضافة السعر.`);
          }
        }
      }

      await loadZones();

      const summary = `تم الاستيراد: ${createdZones} منطقة جديدة، ${createdRates} سعر جديد، ${updatedRates} سعر محدث.`;
      if (errors.length > 0) {
        setImportMessage(`${summary} بعض السطور لم تُستورد.`);
      } else {
        setImportMessage(summary);
      }
    } catch {
      setImportMessage("تعذر قراءة الملف. تأكد من صيغة Excel.");
    } finally {
      setIsImporting(false);
    }
  };

  const updateRateDraft = (
    zoneId: string,
    field: keyof RateDraft,
    value: string,
  ) => {
    setRateDrafts((prev) => ({
      ...prev,
      [zoneId]: { ...(prev[zoneId] ?? { startYear: "", pricePerMeter: "" }), [field]: value },
    }));
  };

  const createRate = async (zoneId: string) => {
    setMessage(null);
    const draft = rateDrafts[zoneId];
    const startYear = Number(draft?.startYear);
    const pricePerMeter = Number(draft?.pricePerMeter);

    if (!isValidYear(startYear)) {
      setMessage("يرجى إدخال سنة بداية صحيحة للسعر.");
      return;
    }
    if (!Number.isFinite(pricePerMeter) || pricePerMeter <= 0) {
      setMessage("يرجى إدخال سعر صحيح للمتر.");
      return;
    }

    const response = await fetch(`/api/zones/${zoneId}/rates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startYear, pricePerMeter }),
    });

    if (response.status === 401) {
      setMessage("يرجى تسجيل الدخول لإدارة الأسعار.");
      return;
    }

    if (!response.ok) {
      setMessage("تعذر إضافة السعر. تأكد من عدم تكرار السنة.");
      return;
    }

    setRateDrafts((prev) => ({
      ...prev,
      [zoneId]: { startYear: "", pricePerMeter: "" },
    }));
    await loadZones();
  };

  const updateRate = async (zoneId: string, rateId: string) => {
    setMessage(null);
    const edits = rateEdits[rateId];
    const startYear = Number(edits?.startYear);
    const pricePerMeter = Number(edits?.pricePerMeter);

    if (!isValidYear(startYear)) {
      setMessage("يرجى إدخال سنة بداية صحيحة للسعر.");
      return;
    }
    if (!Number.isFinite(pricePerMeter) || pricePerMeter <= 0) {
      setMessage("يرجى إدخال سعر صحيح للمتر.");
      return;
    }

    const response = await fetch(`/api/zones/${zoneId}/rates/${rateId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startYear, pricePerMeter }),
    });

    if (response.status === 401) {
      setMessage("يرجى تسجيل الدخول لإدارة الأسعار.");
      return;
    }

    if (!response.ok) {
      setMessage("تعذر تعديل السعر.");
      return;
    }

    await loadZones();
  };

  const deleteRate = async (zoneId: string, rateId: string) => {
    setMessage(null);
    const response = await fetch(`/api/zones/${zoneId}/rates/${rateId}`, {
      method: "DELETE",
    });

    if (response.status === 401) {
      setMessage("يرجى تسجيل الدخول لإدارة الأسعار.");
      return;
    }

    if (!response.ok) {
      setMessage("تعذر حذف السعر.");
      return;
    }

    await loadZones();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-2 sm:px-0">
      <header className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-indigo-50/40 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500">
          الإعدادات
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900 sm:text-3xl">
          إعداد المناطق والأسعار
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          أدخل أسعار المتر المربع حسب المنطقة والسنة. السعر يبقى معتمداً حتى
          يتم تغييره بسنة جديدة.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 text-xs text-slate-600 ">
            <p className="text-sm font-semibold text-slate-900">خطوات سريعة</p>
            <ol className="mt-2 space-y-1">
              <li>1) أضف المناطق المعتمدة في الجماعة.</li>
              <li>2) حدّد سنة بداية كل سعر.</li>
              <li>3) احفظ التعديلات قبل المغادرة.</li>
            </ol>
          </div>
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-xs text-indigo-900 ">
            <p className="text-sm font-semibold text-indigo-900">
              تذكير التغييرات
            </p>
            <p className="mt-2">
              أي سعر جديد يبقى معتمداً حتى تقوم بإضافة سنة جديدة.
            </p>
          </div>
        </div>
      </header>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-2 text-xs font-semibold text-slate-600">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("zones")}
            className={`rounded-full px-4 py-2 transition ${
              activeTab === "zones"
                ? "bg-indigo-600 text-white"
                : "hover:bg-slate-50"
            }`}
          >
            إعدادات المناطق
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("info")}
            className={`rounded-full px-4 py-2 transition ${
              activeTab === "info"
                ? "bg-indigo-600 text-white"
                : "hover:bg-slate-50"
            }`}
          >
            معلومات الطباعة
          </button>
        </div>
      </div>
      {activeTab === "zones" && (
      <section className="rounded-3xl border border-slate-200/80 bg-white/95 p-7 ">
        <h2 className="text-xl font-semibold text-slate-900">إضافة منطقة</h2>
        <p className="mt-1 text-xs text-slate-500">
          أدخل اسم المنطقة ثم أضف أسعارها حسب سنة البداية.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <input
            type="text"
            value={newZoneName}
            onChange={(event) => setNewZoneName(event.target.value)}
            placeholder="مثال: منطقة مجهزة"
            className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-sm  transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
          />
          <button
            type="button"
            onClick={createZone}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            إضافة منطقة
          </button>
        </div>
        {message && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {message}
          </div>
      )}
      </section>
      )}
      {activeTab === "zones" && (
      <section className="rounded-3xl border border-slate-200/80 bg-white/95 p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              استيراد ملف Excel
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              استخدم النموذج، اكتب المناطق والأسعار، ثم قم بالاستيراد لتحديث
              الإعدادات بسرعة.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadTemplate}
            className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100"
          >
            تحميل نموذج Excel
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImport}
              className="hidden"
            />
            <span>استيراد ملف Excel</span>
          </label>
          {isImporting && (
            <span className="text-xs text-slate-500">جاري الاستيراد...</span>
      )}
        </div>
        <div className="mt-3 text-xs text-slate-500">
          الأعمدة المطلوبة: ZoneName / StartYear / PricePerMeter. يمكنك تكرار
          اسم المنطقة لسنوات متعددة.
        </div>
        {importMessage && (
          <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            {importMessage}
          </div>
      )}
      </section>
      )}
      {activeTab === "info" && (
      <section className="rounded-3xl border border-slate-200/80 bg-white/95 p-7">
        <h2 className="text-xl font-semibold text-slate-900">معلومات الطباعة</h2>
        <p className="mt-1 text-xs text-slate-500">
          هذه البيانات تظهر في صفحة الطباعة عند استخراج تقرير PDF.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-xs font-semibold text-slate-600"> اسم الجماعة</label>
            <input
              type="text"
              value={printConfig.communeName}
              onChange={(event) =>
                updatePrintField("communeName", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
            />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-xs font-semibold text-slate-600"> الإقليم / العمالة</label>
            <input
              type="text"
              value={printConfig.provinceName}
              onChange={(event) =>
                updatePrintField("provinceName", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none "
            />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-xs font-semibold text-slate-600"> المصلحة / القسم </label>
            <input
              type="text"
              value={printConfig.serviceName}
              onChange={(event) =>
                updatePrintField("serviceName", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
            />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-xs font-semibold text-slate-600"> الهاتف</label>
            <input
              type="text"
              value={printConfig.phone}
              onChange={(event) =>
                updatePrintField("phone", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
            />
          
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="md:col-span-2 space-y-2 text-xs font-semibold text-slate-600"> العنوان</label>
            <input
              type="text"
              value={printConfig.address}
              onChange={(event) =>
                updatePrintField("address", event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
            />
          </div>
          
          <div className="md:col-span-2 flex flex-col gap-1">
            <label className="space-y-2 text-xs font-semibold text-slate-600"> ملاحظة أسفل التقرير</label>
            <textarea
              value={printConfig.footerNote}
              onChange={(event) =>
                updatePrintField("footerNote", event.target.value)
              }
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
            />
          </div>
          
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={savePrintConfig}
            className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            حفظ معلومات الطباعة
          </button>
          {printMessage && (
            <span className="text-xs text-slate-500">{printMessage}</span>
      )}
        </div>
      </section>
      )}
      {activeTab === "zones" && (
      <section className="space-y-8">

        {zones.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6 text-sm text-slate-600">
            لا توجد مناطق بعد. أضف منطقة أولاً.
          </div>
      )}

        {zones.map((zone) => {
          const isOpen = openZones[zone.id] ?? false;

          return (
            <div
              key={zone.id}
              className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 "
            >
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/80 px-4 py-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  اسم المنطقة
                </p>
                <p className="text-base font-semibold text-slate-900">
                  {zoneEdits[zone.id] ?? zone.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {zone.rates.length} أسعار مسجلة
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleZone(zone.id)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700  transition hover:bg-slate-50"
              >
                <span>{isOpen ? "إخفاء التفاصيل" : "عرض التفاصيل"}</span>
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {isOpen && (
              <>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white px-4 py-4">
                  <div className="flex-1 ">
                    <label className="text-xs font-semibold text-slate-500">
                      اسم المنطقة
                    </label>
                    <input
                      value={zoneEdits[zone.id] ?? zone.name}
                      onChange={(event) =>
                        setZoneEdits((prev) => ({
                          ...prev,
                          [zone.id]: event.target.value,
                        }))
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm  transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => updateZone(zone.id)}
                      className="rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      حفظ
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteZone(zone.id)}
                      className="rounded-full border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      حذف
                    </button>
                  </div>
            </div>

            <div className="mt-6 rounded-2xl border border-indigo-100/80 bg-indigo-50/70 p-4">
              <h3 className="text-sm font-semibold text-indigo-900">
                إضافة سعر جديد
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                <input
                  type="number"
                  value={rateDrafts[zone.id]?.startYear ?? ""}
                  onChange={(event) =>
                    updateRateDraft(zone.id, "startYear", event.target.value)
                  }
                  placeholder="سنة البداية"
                  className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm  transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
                />
                <input
                  type="number"
                  value={rateDrafts[zone.id]?.pricePerMeter ?? ""}
                  onChange={(event) =>
                    updateRateDraft(zone.id, "pricePerMeter", event.target.value)
                  }
                  placeholder="السعر للمتر (د.م)"
                  className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm  transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
                />
                <button
                      type="button"
                      onClick={() => createRate(zone.id)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white  transition hover:bg-indigo-700"
                      aria-label="إضافة السعر"
                      title="إضافة السعر"
                    >
                      <svg
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M10 4a1 1 0 011 1v4h4a1 1 0 110 2h-4v4a1 1 0 11-2 0v-4H5a1 1 0 110-2h4V5a1 1 0 011-1z" />
                      </svg>
                    </button>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {zone.rates.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-500">
                  لا توجد أسعار لهذه المنطقة بعد.
                </div>
      )}

              {zone.rates.map((rate) => (
                <div
                  key={rate.id}
                  className="rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-4 "
                >
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                    <div>
                      <label className="text-xs font-semibold text-slate-500">
                        سنة البداية
                      </label>
                      <input
                        type="number"
                        value={rateEdits[rate.id]?.startYear ?? rate.startYear}
                        onChange={(event) =>
                          setRateEdits((prev) => ({
                            ...prev,
                            [rate.id]: {
                              ...(prev[rate.id] ?? {
                                startYear: String(rate.startYear),
                                pricePerMeter: String(rate.pricePerMeter),
                              }),
                              startYear: event.target.value,
                            },
                          }))
                        }
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm  transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500">
                        السعر للمتر (د.م)
                      </label>
                      <input
                        type="number"
                        value={
                          rateEdits[rate.id]?.pricePerMeter ??
                          rate.pricePerMeter
                        }
                        onChange={(event) =>
                          setRateEdits((prev) => ({
                            ...prev,
                            [rate.id]: {
                              ...(prev[rate.id] ?? {
                                startYear: String(rate.startYear),
                                pricePerMeter: String(rate.pricePerMeter),
                              }),
                              pricePerMeter: event.target.value,
                            },
                          }))
                        }
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm  transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200/60"
                      />
                    </div>
                    <div className="flex flex-col justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => updateRate(zone.id, rate.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white  transition hover:bg-slate-800"
                        aria-label="حفظ السعر"
                        title="حفظ السعر"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.704 5.29a1 1 0 010 1.414l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.414l2.793 2.793 6.793-6.793a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRate(zone.id, rate.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-600  transition hover:bg-red-50"
                        aria-label="حذف السعر"
                        title="حذف السعر"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path d="M6 2a1 1 0 00-1 1v1H3.5a1 1 0 000 2h.645l.82 9.02A2 2 0 007.96 17h4.08a2 2 0 001.995-1.98L14.855 6H15.5a1 1 0 100-2H14V3a1 1 0 00-1-1H6zm2 5a1 1 0 012 0v6a1 1 0 11-2 0V7zm4 0a1 1 0 112 0v6a1 1 0 11-2 0V7z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
              </>
      )}
            </div>
        );
        })}
      </section>
      )}
      {activeTab === "info" && (
      <section className="rounded-3xl border border-indigo-100/80 bg-gradient-to-br from-indigo-50/80 via-white to-indigo-100/60 p-6 text-sm text-indigo-900 ">
        <h2 className="text-lg font-semibold">معلومة عامة عن النطاقات</h2>
        <p className="mt-2 text-xs text-indigo-800">
          المصادر العامة تشير إلى ثلاث فئات تقريبية للثمن (تختلف حسب الجماعة):
          مناطق مجهزة بين 15 و 30 د.م/م²، مناطق متوسطة بين 5 و 15 د.م/م²، ومناطق
          ضعيفة بين 0.5 و 2 د.م/م². يمكنك إدخال الأسعار المعتمدة في جماعتك حسب
          القرارات الرسمية.
        </p>
      </section>
      )}

    </div>
  );
}
