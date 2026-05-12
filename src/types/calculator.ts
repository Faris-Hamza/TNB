export type ZoneRate = {
  id: string;
  startYear: number;
  pricePerMeter: number;
};

export type Zone = {
  id: string;
  name: string;
  rates: ZoneRate[];
};

export type YearDetail = {
  year: number;
  base: number;
  penalty: number;
  rate: number;
  monthsDiff: number;
  total: number;
  isExempt: boolean;
  declarationFiled: boolean;
  declarationDue: boolean;
  zoneName: string;
  declarationFine: number;
  calculatedDeclarationFine: number;
  pricePerMeter: number;
  surface?: number;
  exemptThreshold?: number;
};

export type Result = {
  totalBase: number;
  totalPenalty: number;
  declarationFines: number;
  grandTotal: number;
  reference?: string;
  yearlyDetails: YearDetail[];
};
