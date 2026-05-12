export const MIN_YEAR = 1900;
export const EXEMPT_THRESHOLD_BEFORE_2021 = 100;
export const EXEMPT_THRESHOLD_FROM_2021 = 200;
export const BASE_PENALTY_RATE = 15;
export const MONTHLY_PENALTY_RATE = 0.5;
export const DECLARATION_FINE_RATE = 0.15;
export const DECLARATION_MIN_FINE = 500;

export const getExemptThreshold = (year: number): number => {
  return year < 2021 ? EXEMPT_THRESHOLD_BEFORE_2021 : EXEMPT_THRESHOLD_FROM_2021;
};
