"use client";

import { useEffect, useMemo, useState } from "react";
import type { Result } from "@/types/calculator";
import { formatMoney } from "@/lib/format";
import Link from "next/link";

type Props = {
  result: Result;
  saveState: "idle" | "saving" | "error";
  saveError: string | null;
  onSave?: (next: { result: Result; excludedYears: number[] }) => void | Promise<void>;
};

export default function ResultsSection({
  result,
  saveState,
  saveError,
  onSave,
}: Props) {
  const [excludedYearsByYear, setExcludedYearsByYear] = useState<
    Record<number, boolean>
  >({});

  useEffect(() => {
    setExcludedYearsByYear((prev) => {
      const next: Record<number, boolean> = {};
      for (const detail of result.yearlyDetails) {
        next[detail.year] = prev[detail.year] ?? false;
      }
      return next;
    });
  }, [result.yearlyDetails]);

  const excludedYears = useMemo(
    () =>
      Object.keys(excludedYearsByYear)
        .map((value) => Number(value))
        .filter((year) => Number.isInteger(year) && excludedYearsByYear[year])
        .sort((a, b) => a - b),
    [excludedYearsByYear],
  );

  const includedDetails = useMemo(
    () =>
      result.yearlyDetails.filter(
        (detail) => !excludedYearsByYear[detail.year],
      ),
    [excludedYearsByYear, result.yearlyDetails],
  );

  const adjustedTotals = useMemo(() => {
    let totalBase = 0;
    let totalPenalty = 0;
    let declarationFines = 0;

    for (const detail of includedDetails) {
      if (!detail.isExempt) {
        totalBase += detail.base;
      }
      totalPenalty += detail.penalty;
      declarationFines += detail.declarationFine;
    }

    return {
      totalBase,
      totalPenalty,
      declarationFines,
      grandTotal: totalBase + totalPenalty + declarationFines,
    };
  }, [includedDetails]);

  const adjustedResultForSave = useMemo((): Result => {
    return {
      ...result,
      totalBase: adjustedTotals.totalBase,
      totalPenalty: adjustedTotals.totalPenalty,
      declarationFines: adjustedTotals.declarationFines,
      grandTotal: adjustedTotals.grandTotal,
      yearlyDetails: includedDetails,
    };
  }, [adjustedTotals, includedDetails, result]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 ">
      <h2 className="text-xl font-semibold text-slate-900">نتائج الحساب</h2>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        {result.reference && (
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-indigo-700">
            المرجع: {result.reference}
          </span>
        )}
        {saveState === "saving" && (
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-500">
            جار حفظ السجل...
          </span>
        )}
        {saveState === "error" && saveError && (
          <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-red-600">
            {saveError}
          </span>
        )}
        {onSave && (
          <button
            type="button"
            onClick={() =>
              void onSave({ result: adjustedResultForSave, excludedYears })
            }
            disabled={saveState === "saving" || includedDetails.length === 0}
            className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            حفظ في السجل
          </button>
        )}
        <Link className="text-blue-500 underline text-sm" href="/history">
          مراجعة السجلات
        </Link>
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-700">
              استثناء سنوات من الإجمالي
            </p>
            <p className="mt-1 text-xs text-slate-500">
              أزل التحديد عن أي سنة لاستثنائها من حساب المجاميع.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setExcludedYearsByYear((prev) => {
                const next: Record<number, boolean> = {};
                for (const detail of result.yearlyDetails) {
                  next[detail.year] = false;
                }
                return next;
              })
            }
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            disabled={excludedYears.length === 0}
          >
            احتساب جميع السنوات
          </button>
        </div>
        {excludedYears.length > 0 && (
          <div className="mt-3 text-xs text-slate-600">
            سنوات مستثناة:{" "}
            <span className="font-semibold">{excludedYears.join("، ")}</span>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {result.yearlyDetails.map((detail) => (
          <div
            key={detail.year}
            className={`rounded-xl border-2 p-4 ${
              detail.isExempt
                ? "border-green-200 bg-green-50"
                : "border-indigo-100 bg-indigo-50"
            } ${excludedYearsByYear[detail.year] ? "opacity-60" : ""}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-900">
                سنة {detail.year}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700">
                  <input
                    type="checkbox"
                    checked={!excludedYearsByYear[detail.year]}
                    onChange={(event) =>
                      setExcludedYearsByYear((prev) => ({
                        ...prev,
                        [detail.year]: !event.target.checked,
                      }))
                    }
                    className="accent-indigo-600"
                  />
                  احتساب
                </div>
                {excludedYearsByYear[detail.year] && (
                  <span className="rounded-full bg-slate-500 px-3 py-1 text-white">
                    مستثناة من الإجمالي
                  </span>
                )}
                {detail.isExempt && (
                  <span className="rounded-full bg-green-500 px-3 py-1 text-white">
                    إعفاء أقل من {detail.exemptThreshold} د.م
                  </span>
                )}
                {!detail.declarationFiled && (
                  <span className="rounded-full bg-red-500 px-3 py-1 text-white">
                    بدون تصريح
                  </span>
                )}
                {!detail.declarationFiled && !detail.declarationDue && (
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-white">
                    مهلة التصريح لم تنته بعد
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
                    <span className="text-slate-500">الأشهر:</span>{" "}
                    {detail.monthsDiff} شهر
                  </div>
                  <div>
                    <span className="text-slate-500">نسبة الذعيرة:</span>{" "}
                    {detail.rate.toFixed(2)}%
                  </div>
                  <div>
                    <span className="text-slate-500">مبلغ الذعيرة:</span>{" "}
                    {formatMoney(detail.penalty)}
                  </div>
                </>
              )}
              {detail.declarationFine > 0 && (
                <div className="rounded-lg bg-red-100 px-3 py-2 text-xs text-red-700 md:col-span-2">
                  غرامة التصريح: {formatMoney(detail.declarationFine)} (15% =
                  {` ${formatMoney(detail.calculatedDeclarationFine)}`} )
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
          <span>إجمالي الأساس</span>
          <span className="font-semibold">
            {formatMoney(adjustedTotals.totalBase)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>إجمالي الذعائر</span>
          <span className="font-semibold text-orange-600">
            {formatMoney(adjustedTotals.totalPenalty)}
          </span>
        </div>
        {adjustedTotals.declarationFines > 0 && (
          <div className="flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 text-red-700">
            <span>إجمالي غرامات التصريح</span>
            <span className="font-semibold">
              {formatMoney(adjustedTotals.declarationFines)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 px-4 py-3 text-lg font-semibold text-white">
          <span>الإجمالي النهائي</span>
          <span>{formatMoney(adjustedTotals.grandTotal)}</span>
        </div>
        {excludedYears.length > 0 && (
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>الإجمالي الأصلي (قبل الاستثناء)</span>
            <span className="font-semibold">{formatMoney(result.grandTotal)}</span>
          </div>
        )}
      </div>
    </section>
  );
}
