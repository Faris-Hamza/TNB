import {
  BASE_PENALTY_RATE,
  DECLARATION_FINE_RATE,
  DECLARATION_MIN_FINE,
  getExemptThreshold,
  MIN_YEAR,
  MONTHLY_PENALTY_RATE,
} from "@/constants/calculator";
import type { Result, Zone, ZoneRate, YearDetail } from "@/types/calculator";

export const getApplicableRate = (rates: ZoneRate[], year: number) => {
  let selected: ZoneRate | null = null;
  for (const rate of rates) {
    if (rate.startYear <= year) {
      selected = rate;
    }
  }
  return selected;
};

export const calculatePenalty = (
  year: number,
  surface: number,
  pricePerMeter: number,
  paymentDate: Date,
) => {
  const baseAmount = surface * pricePerMeter;
  const exemptThreshold = getExemptThreshold(year);
  const isExempt = baseAmount < exemptThreshold;

  if (isExempt) {
    return {
      base: baseAmount,
      penalty: 0,
      rate: 0,
      total: 0,
      monthsDiff: 0,
      isExempt: true,
    };
  }

  const penaltyStartDate = new Date(year, 2, 1);

  if (paymentDate < penaltyStartDate) {
    return {
      base: baseAmount,
      penalty: 0,
      rate: 0,
      total: baseAmount,
      monthsDiff: 0,
      isExempt: false,
    };
  }

  const monthsDiff =
    (paymentDate.getFullYear() - penaltyStartDate.getFullYear()) * 12 +
    (paymentDate.getMonth() - penaltyStartDate.getMonth());

  const penaltyRate = BASE_PENALTY_RATE + monthsDiff * MONTHLY_PENALTY_RATE;
  const penaltyAmount = baseAmount * (penaltyRate / 100);
  const total = baseAmount + penaltyAmount;

  return {
    base: baseAmount,
    penalty: penaltyAmount,
    rate: penaltyRate,
    total,
    monthsDiff,
    isExempt: false,
  };
};

type BuildResultParams = {
  surfaceValue: number;
  startYearValue: number;
  currentYear: number;
  paymentDate: Date;
  defaultZone: Zone;
  zoneMapByYear: Record<number, Zone>;
  declarationByYear: Record<number, boolean>;
  surfaceByYear?: Record<number, number>;
};

export const buildCalculation = ({
  surfaceValue,
  startYearValue,
  currentYear,
  paymentDate,
  defaultZone,
  zoneMapByYear,
  declarationByYear,
  surfaceByYear = {},
}: BuildResultParams): Result | { error: string } => {
  const yearsToCalculate = Array.from(
    { length: currentYear - startYearValue + 1 },
    (_, index) => startYearValue + index,
  );

  let totalBase = 0;
  let totalPenalty = 0;
  let declarationFines = 0;
  const yearlyDetails: YearDetail[] = [];

  for (const year of yearsToCalculate) {
    const selectedZone = zoneMapByYear[year] ?? defaultZone;
    const yearSurface = surfaceByYear[year] ?? surfaceValue;
    const rate = getApplicableRate(selectedZone.rates, year);
    if (!rate) {
      return { error: `لا توجد تعريفة محددة للسنة ${year}.` };
    }

    const calculation = calculatePenalty(
      year,
      yearSurface,
      rate.pricePerMeter,
      paymentDate,
    );

    if (!calculation.isExempt) {
      totalBase += calculation.base;
    }
    totalPenalty += calculation.penalty;

    const declarationFiled = Boolean(declarationByYear[year]);
    const declarationDueDate = new Date(year, 2, 1);
    const declarationDue = paymentDate >= declarationDueDate;

    let declarationFine = 0;
    if (!declarationFiled && declarationDue) {
      const calculatedFine = calculation.base * DECLARATION_FINE_RATE;
      declarationFine = Math.max(calculatedFine, DECLARATION_MIN_FINE);
    }
    declarationFines += declarationFine;

    yearlyDetails.push({
      year,
      declarationFiled,
      declarationDue,
      zoneName: selectedZone.name,
      declarationFine,
      calculatedDeclarationFine: calculation.base * DECLARATION_FINE_RATE,
      pricePerMeter: rate.pricePerMeter,
      surface: yearSurface,
      exemptThreshold: getExemptThreshold(year),
      ...calculation,
    });
  }

  return {
    totalBase,
    totalPenalty,
    declarationFines,
    grandTotal: totalBase + totalPenalty + declarationFines,
    yearlyDetails,
  };
};

export const isValidYear = (year: number) =>
  Number.isInteger(year) && year >= MIN_YEAR;
