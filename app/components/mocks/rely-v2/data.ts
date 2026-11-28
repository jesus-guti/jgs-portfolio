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

export type DetectionClass =
  | "flange"
  | "hole"
  | "plate"
  | "slot"
  | "washer"
  | "crack"
  | "cap"
  | "thread";

export type InspectionDetection = {
  readonly className: DetectionClass;
  /** Box on the 400×250 camera frame. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly confidence: number;
  readonly verdict: "pass" | "fail";
};

export type InspectionStep = {
  readonly part: "flange" | "plate" | "washer" | "cap";
  readonly verdict: "OK" | "KO";
  readonly inspectionId: string;
  readonly counts: {
    readonly total: number;
    readonly ok: number;
    readonly ko: number;
    readonly rework: number;
  };
  readonly detections: readonly InspectionDetection[];
};

/**
 * One previewer cycle: four invented parts, one of them rejected.
 * Step 0 is the static frame shown with reduced motion.
 */
export const inspectionCycle: readonly InspectionStep[] = [
  {
    part: "flange",
    verdict: "OK",
    inspectionId: "a7c3-91f0",
    counts: { total: 1284, ok: 1251, ko: 21, rework: 12 },
    detections: [
      { className: "flange", x: 110, y: 35, width: 180, height: 180, confidence: 0.98, verdict: "pass" },
      { className: "hole", x: 248, y: 53, width: 24, height: 24, confidence: 0.97, verdict: "pass" },
    ],
  },
  {
    part: "plate",
    verdict: "OK",
    inspectionId: "b2e8-04d7",
    counts: { total: 1285, ok: 1252, ko: 21, rework: 12 },
    detections: [
      { className: "plate", x: 62, y: 72, width: 276, height: 108, confidence: 0.96, verdict: "pass" },
      { className: "slot", x: 228, y: 111, width: 72, height: 30, confidence: 0.94, verdict: "pass" },
    ],
  },
  {
    part: "washer",
    verdict: "KO",
    inspectionId: "c915-7a2e",
    counts: { total: 1286, ok: 1252, ko: 22, rework: 12 },
    detections: [
      { className: "washer", x: 116, y: 41, width: 168, height: 168, confidence: 0.95, verdict: "pass" },
      { className: "crack", x: 250, y: 82, width: 32, height: 44, confidence: 0.91, verdict: "fail" },
    ],
  },
  {
    part: "cap",
    verdict: "OK",
    inspectionId: "d40b-e63c",
    counts: { total: 1287, ok: 1253, ko: 22, rework: 12 },
    detections: [
      { className: "cap", x: 124, y: 49, width: 152, height: 152, confidence: 0.97, verdict: "pass" },
      { className: "thread", x: 174, y: 99, width: 52, height: 52, confidence: 0.93, verdict: "pass" },
    ],
  },
];

/** Confidence as the app prints it in overlay labels: `label (97%)`. */
export function formatConfidence(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export const flowModel = "yolov8n";

/** Invented engine timings for the «Listo» pill of each node, in ms. */
export const flowTimings = {
  trigger: 1,
  images: 18,
  live: 6,
  detector: 42,
  evaluation: 2,
  result: 3,
} as const;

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
