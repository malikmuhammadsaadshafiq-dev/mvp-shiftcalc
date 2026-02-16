export interface Shift {
  id: string;
  date: string;
  startTime: number;
  endTime: number;
  breakDuration: number;
  baseRate: number;
  nightDiffRate: number;
  weekendDiffRate: number;
  isWeekend: boolean;
  notes: string;
}

export interface PayCalculation {
  regularHours: number;
  dailyOTHours: number;
  weeklyOTHours: number;
  nightHours: number;
  totalPay: number;
  breakdown: {
    regular: number;
    dailyOT: number;
    weeklyOT: number;
    nightDiff: number;
    weekendDiff: number;
  };
}

export interface Settings {
  baseRate: number;
  nightDiffPercent: number;
  weekendDiffPercent: number;
  dailyOTThreshold: number;
  weeklyOTThreshold: number;
  otMultiplier: number;
}