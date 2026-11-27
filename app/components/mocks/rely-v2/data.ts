import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

export type RelyMockCopy = Dictionary["rely"]["mocks"];

/** Invented data. No real client, part, plant or person. */
export const station = {
  line: "L-02",
  recipe: "FL-12",
  version: "v7",
  inspectionId: "a7c3-91f0",
  confidence: 0.98,
  counts: { total: 1284, ok: 1251, ko: 21, rework: 12 },
  telemetry: [
    { label: "SSD", value: "62%" },
    { label: "GPU", value: "71%" },
    { label: "CPU", value: "24%" },
    { label: "RAM", value: "58%" },
    { label: "TEMP", value: "64°C" },
  ],
} as const;

export const flowModel = "yolov8n";

export const overlayDetections = {
  defectScore: 0.91,
} as const;

/** Inspected parts per hour, morning shift. */
export const hourlyVolume = [
  { hour: "06", value: 92 },
  { hour: "07", value: 141 },
  { hour: "08", value: 156 },
  { hour: "09", value: 149 },
  { hour: "10", value: 118 },
  { hour: "11", value: 163 },
  { hour: "12", value: 171 },
  { hour: "13", value: 152 },
  { hour: "14", value: 142 },
] as const;

export function formatInteger(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale, { useGrouping: "always" }).format(value);
}

export function formatPercent(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatScore(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
