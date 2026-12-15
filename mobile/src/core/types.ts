export type Country = "general" | "EC" | "CL" | "AR";
export type FocusCountry = "none" | "EC" | "CL" | "AR";
export type Grade = "again" | "hard" | "good" | "easy";
export type Stage = "new" | "young" | "learning" | "mature";
export interface Variant { country: Exclude<Country,"general">; form: string; pronunciation?: string; example?: string; note?: string; }
export interface Card {
  id: string; es: string; en: string; pronunciation: string; category: string;
  example: string; country: Country; note: string; standard: string; variants: Variant[];
}
export interface CardState {
  reps: number; lapses: number; ease: number; intervalDays: number; due: number;
  lastReviewed: number | null; reviews: number; stage: Stage; peakStage: Stage;
  stretchReviews?: number; lastFormat?: string; formatCounts?: Record<string,number>;
  hintsUsed?: number; calibration?: { n: number; confSum: number; correct: number };
}
export type Progress = Record<string, CardState>;
export interface DialectSettings {
  base: "castilian"; focusCountry: FocusCountry; regionalShare: number;
  variantDisplay: "inline" | "separate" | "hidden";
  drillTarget: "mixed" | "standard" | "regional";
}
export interface AppSettings { ttsRate: number; autoAdvance: boolean; dialect: DialectSettings; }
