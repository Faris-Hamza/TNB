"use client";

import { useEffect, useMemo, useState } from "react";
import ResultsSection from "@/components/calculator/ResultsSection";
import {
  BASE_PENALTY_RATE,
  DECLARATION_FINE_RATE,
  DECLARATION_MIN_FINE,
  EXEMPT_THRESHOLD_BEFORE_2021,
  EXEMPT_THRESHOLD_FROM_2021,
  MIN_YEAR,
  MONTHLY_PENALTY_RATE,
} from "@/constants/calculator";
import { buildCalculation } from "@/lib/calculator";
import { DEFAULT_HISTORY_STATUS } from "@/lib/history";
import type { Result, Zone } from "@/types/calculator";

export default function Home() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [surface, setSurface] = useState("");
  const [startYear, setStartYear] = useState("");
  const [defaultZoneId, setDefaultZoneId] = useState("");
  const [zoneByYear, setZoneByYear] = useState<Record<number, string>>({});
  const [surfaceByYear, setSurfaceByYear] = useState<Record<number, number>>({});
  const [declarationByYear, setDeclarationByYear] = useState<
    Record<number, boolean>
  >({});
  const [paymentDate, setPaymentDate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [calculationInput, setCalculationInput] = useState<{
    surface: number;
    startYear: number;
    paymentDate: string;
    defaultZoneName: string;
    currentYear: number;
  } | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "error">(
    "idle",
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const penaltyInfoText = useMemo(
    () =>
      `نسب الذعيرة: ${BASE_PENALTY_RATE}% + ${MONTHLY_PENALTY_RATE}% عن كل شهر تأخير ابتداءً من 1 مارس.`,
    [],
  );
  const declarationFineInfo = useMemo(
    () =>
      `غرامة التصريح: ${DECLARATION_FINE_RATE * 100}% من الأساس وبحد أدنى ${DECLARATION_MIN_FINE} درهم عند عدم التصريح.`,
    [],
  );
  const exemptThresholdInfo = useMemo(
    () =>
      `الإعفاء: أقل من ${EXEMPT_THRESHOLD_BEFORE_2021} درهم قبل 2021، وأقل من ${EXEMPT_THRESHOLD_FROM_2021} درهم من 2021 فما فوق.`,
    [],
  );

  useEffect(() => {
    const loadZones = async () => {
      const response = await fetch("/api/zones");
      if (response.status === 401) {
        setZones([]);
        return;
      }
      const data = await response.json();
      setZones(data.zones ?? []);
    };

    loadZones();
  }, []);

  useEffect(() => {
    setPaymentDate(new Date());
  }, []);

  const defaultZone = useMemo(
    () => zones.find((zone) => zone.id === defaultZoneId) ?? null,
    [zones, defaultZoneId],
  );

  const paymentLabel = useMemo(
    () => {
      if (!paymentDate) {
        return "جار التحميل...";
      }

      return new Intl.DateTimeFormat("ar-MA", {
        month: "long",
        year: "numeric",
      }).format(paymentDate);
    },
    [paymentDate],
  );

  const years = useMemo(() => {
    if (!paymentDate) {
      return [];
    }

    const startYearValue = Number(startYear);
    if (!Number.isInteger(startYearValue) || startYearValue < MIN_YEAR) {
      return [];
    }

    const currentYear = paymentDate.getFullYear();
    if (startYearValue > currentYear) {
      return [];
    }

    return Array.from(
      { length: currentYear - startYearValue + 1 },
      (_, index) => startYearValue + index,
    );
  }, [paymentDate, startYear]);

  const zoneMapByYear = useMemo(() => {
    if (!defaultZone || years.length === 0) {
      return {} as Record<number, Zone>;
    }

    const changeYears = Object.keys(zoneByYear)
      .map((key) => Number(key))
      .filter((year) => Number.isInteger(year))
      .sort((a, b) => a - b);

    let currentZone = defaultZone;
    let changeIndex = 0;
    const map: Record<number, Zone> = {};

    for (const year of years) {
      while (
        changeIndex < changeYears.length &&
        changeYears[changeIndex] <= year
      ) {
        const overrideZoneId = zoneByYear[changeYears[changeIndex]];
        const overrideZone = zones.find((zone) => zone.id === overrideZoneId);
        if (overrideZone) {
          currentZone = overrideZone;
        }
        changeIndex += 1;
      }
      map[year] = currentZone;
    }

    return map;
  }, [defaultZone, years, zoneByYear, zones]);

  const saveHistory = async (payload: {
    title: string;
    details: string;
    status?: string;
	    payload?: {
	      input: {
	        surface: number;
	        startYear: number;
	        paymentDate: string;
	        defaultZoneName: string;
	        excludedYears?: number[];
	      };
	      result: Result;
	    };
	  }) => {
    setSaveState("saving");
    setSaveError(null);

    try {
      const response = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        setSaveState("error");
        setSaveError("يرجى تسجيل الدخول لحفظ العملية.");
        return;
      }

      if (!response.ok) {
        throw new Error("failed");
      }

      const entry = (await response.json()) as { reference?: string };
      setResult((prev) =>
        prev ? { ...prev, reference: entry.reference } : prev,
      );
      setSaveState("idle");
    } catch {
      setSaveState("error");
      setSaveError("تعذر حفظ العملية في السجل.");
    }
  };

	  const calculate = () => {
	    setError(null);
	    setResult(null);
	    setCalculationInput(null);
	    setSaveState("idle");
	    setSaveError(null);

    const surfaceValue = Number(surface);
    const startYearValue = Number(startYear);

    if (!paymentDate) {
      setError("يرجى الانتظار حتى تحميل التاريخ.");
      return;
    }

    if (!defaultZone) {
      setError("يرجى اختيار المنطقة الافتراضية.");
      return;
    }

    if (!Number.isFinite(surfaceValue) || surfaceValue <= 0) {
      setError("يرجى إدخال المساحة بالمتر المربع.");
      return;
    }

    if (!Number.isInteger(startYearValue) || startYearValue < MIN_YEAR) {
      setError("يرجى إدخال سنة بداية صحيحة.");
      return;
    }

    const currentYear = paymentDate.getFullYear();
	    if (startYearValue > currentYear) {
	      setError("سنة البداية يجب أن تكون أقل أو تساوي السنة الحالية.");
	      return;
	    }

	    const calculated = buildCalculation({
	      surfaceValue,
	      startYearValue,
	      currentYear,
	      paymentDate,
	      defaultZone,
	      zoneMapByYear,
	      declarationByYear,
	      surfaceByYear,
	    });

    if ("error" in calculated) {
      setError(calculated.error);
      return;
    }

	    const nextResult: Result = calculated;

	    setResult(nextResult);
	    setCalculationInput({
	      surface: surfaceValue,
	      startYear: startYearValue,
	      paymentDate: paymentDate.toISOString(),
	      defaultZoneName: defaultZone.name,
	      currentYear,
	    });
	  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-1 sm:px-0">
      <section className="rounded-2xl border border-indigo-100 bg-white/90 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500">
              ت.ن.ب
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">
              حاسبة الضريبة على الأراضي غير المبنية
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              أدخل مساحة الأرض، المنطقة، وسنة بداية عدم الأداء. سيتم احتساب
              السنوات غير المؤداة تلقائياً حتى تاريخ اليوم.
            </p>
          </div>
          <div className="rounded-2xl bg-indigo-50 px-5 py-4 text-sm text-indigo-900 sm:min-w-[200px]">
            <p className="font-semibold">تاريخ الأداء</p>
            <p className="mt-1 text-lg font-bold">{paymentLabel}</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-indigo-50/80 p-4 text-sm text-indigo-900">
          <p className="font-semibold">{penaltyInfoText}</p>
          <p className="mt-2 text-xs text-indigo-700">{exemptThresholdInfo}</p>
          <p className="mt-1 text-xs text-red-700">{declarationFineInfo}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6">
        <h2 className="text-xl font-semibold text-slate-900">بيانات الحساب</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-sm font-semibold text-slate-700">المساحة (م²) </label>
            <input
              type="number"
              value={surface}
              onChange={(event) => setSurface(event.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
              placeholder="مثال: 120"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-slate-700">المنطقة الافتراضية</label>
            <select
              value={defaultZoneId}
              onChange={(event) => setDefaultZoneId(event.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-sm focus:border-indigo-400 focus:outline-none"
            >
              <option value="">اختر المنطقة الافتراضية</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-sm font-semibold text-slate-700">سنة بداية عدم الأداء </label>
            <input
              type="number"
              value={startYear}
              onChange={(event) => setStartYear(event.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
              placeholder="مثال: 2021"
            />
          </div>
	          
	          
	        </div>

	        {years.length > 0 && (
	          <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-4">
	            <p className="text-sm font-semibold text-slate-700">
	              التصريح حسب السنة
	            </p>
            <p className="mt-1 text-xs text-slate-500">
              تُحتسب غرامة التصريح ابتداءً من 1 مارس لكل سنة غير مصرّح بها.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {years.map((year) => (
                <label
                  key={year}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(declarationByYear[year])}
                    onChange={(event) =>
                      setDeclarationByYear((prev) => ({
                        ...prev,
                        [year]: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                  تم التصريح لسنة {year}
                </label>
              ))}
            </div>
          </div>
        )}

        {years.length > 0 && (
          <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-sm font-semibold text-slate-700">
              تغيير المساحة حسب السنة
            </p>
            <p className="mt-1 text-xs text-slate-500">
              المساحة الافتراضية هي {surface}م². أي تغيير يطبق على تلك السنة وما بعدها حتى يتم تغييره مرة أخرى.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {years.map((year) => (
                <label
                  key={year}
                  className="space-y-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                >
                  <span className="text-xs text-slate-500">سنة {year}</span>
                  <input
                    type="number"
                    value={surfaceByYear[year] ?? surface}
                    onChange={(event) => {
                      const value = event.target.value ? Number(event.target.value) : undefined;
                      setSurfaceByYear((prev) => {
                        const next = { ...prev };
                        if (value === undefined || value === Number(surface)) {
                          delete next[year];
                        } else {
                          next[year] = value;
                        }
                        Object.keys(next).forEach((key) => {
                          const keyYear = Number(key);
                          if (Number.isInteger(keyYear) && keyYear > year) {
                            delete next[keyYear];
                          }
                        });
                        return next;
                      });
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
                    placeholder={surface}
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {years.length > 0 && defaultZone && (
          <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-sm font-semibold text-slate-700">
              تغيير المنطقة حسب السنة
            </p>
            <p className="mt-1 text-xs text-slate-500">
              المنطقة الافتراضية هي {defaultZone.name}. أي تغيير يطبق على تلك
              السنة وما بعدها حتى يتم تغييره مرة أخرى.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {years.map((year) => (
                <label
                  key={year}
                  className="space-y-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                >
                  <span className="text-xs text-slate-500">سنة {year}</span>
                  <select
                    value={zoneMapByYear[year]?.id ?? defaultZone.id}
                    onChange={(event) =>
                      setZoneByYear((prev) => {
                        const next = { ...prev };
                        next[year] = event.target.value;
                        Object.keys(next).forEach((key) => {
                          const keyYear = Number(key);
                          if (Number.isInteger(keyYear) && keyYear > year) {
                            delete next[keyYear];
                          }
                        });
                        return next;
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none"
                  >
                    <option value={defaultZone.id}>
                      افتراضي ({defaultZone.name})
                    </option>
                    {zones
                      .filter((zone) => zone.id !== defaultZone.id)
                      .map((zone) => (
                        <option key={zone.id} value={zone.id}>
                          {zone.name}
                        </option>
                      ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}

        {zones.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            لا توجد مناطق بعد. أضف الأسعار من صفحة الإعدادات أولاً.
          </div>
        )}

        {defaultZone && (
          <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900">
            <p className="font-semibold">
              أسعار المنطقة {defaultZone.name}
            </p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-indigo-700">
              {defaultZone.rates.length === 0 && (
                <span>يرجى إضافة الأسعار في صفحة الإعدادات.</span>
              )}
              {defaultZone.rates.map((rate) => (
                <span
                  key={rate.id}
                  className="rounded-full border border-indigo-200 bg-white px-3 py-1"
                >
                  من {rate.startYear}: {rate.pricePerMeter} د.م/م²
                </span>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={calculate}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 py-4 text-lg font-semibold text-white transition hover:from-indigo-700 hover:to-indigo-800"
        >
          احسب الضريبة
        </button>
      </section>

      {result && (
        <ResultsSection
          result={result}
          saveState={saveState}
          saveError={saveError}
          onSave={async (next) => {
            if (!calculationInput) {
              setSaveState("error");
              setSaveError("يرجى إعادة الحساب قبل حفظ السجل.");
              return;
            }

            const excludedYearsText =
              next.excludedYears.length > 0
                ? `، سنوات مستثناة: ${next.excludedYears.join("، ")}`
                : "";
            const details = `المساحة: ${calculationInput.surface}م²، المنطقة: ${
              calculationInput.defaultZoneName
            }، السنوات: ${calculationInput.startYear}-${calculationInput.currentYear}${excludedYearsText}، الإجمالي: ${next.result.grandTotal.toFixed(
              2,
            )} د.م`;

            await saveHistory({
              title: `???? TNB - ${calculationInput.defaultZoneName}`,
              details,
              status: DEFAULT_HISTORY_STATUS,
              payload: {
                input: {
                  surface: calculationInput.surface,
                  startYear: calculationInput.startYear,
                  paymentDate: calculationInput.paymentDate,
                  defaultZoneName: calculationInput.defaultZoneName,
                  excludedYears: next.excludedYears,
                },
                result: next.result,
              },
            });
          }}
        />
      )}
    </div>
  );
}
