import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

export type RelyMockCopy = Dictionary["rely"]["mocks"];

/** Invented data. No real client, part, plant or person. */
export const station = {
  line: "L-02",
  recipe: "FL-12",
  version: "v7",
  counts: { total: 1284, ok: 1251, ko: 21, rework: 12 },
  batch: "L-0412",
  /** Host telemetry; the tone follows compactRatioTextClass (>50% warning) and the temperature scale. */
  telemetry: [
    { label: "SSD", value: "41%", tone: "default" },
    { label: "GPU", value: "63%", tone: "warning" },
    { label: "CPU", value: "24%", tone: "default" },
    { label: "RAM", value: "46%", tone: "default" },
    { label: "TEMP", value: "52°C", tone: "info" },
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
  /** Box on the 400×300 (4:3) camera frame. */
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
    counts: { total: 1, ok: 1, ko: 0, rework: 0 },
    detections: [
      { className: "flange", x: 104, y: 54, width: 192, height: 192, confidence: 0.98, verdict: "pass" },
      { className: "hole", x: 236, y: 90, width: 24, height: 24, confidence: 0.97, verdict: "pass" },
    ],
  },
  {
    part: "plate",
    verdict: "OK",
    inspectionId: "b2e8-04d7",
    counts: { total: 2, ok: 2, ko: 0, rework: 0 },
    detections: [
      { className: "plate", x: 54, y: 89, width: 292, height: 122, confidence: 0.96, verdict: "pass" },
      { className: "slot", x: 226, y: 132, width: 80, height: 36, confidence: 0.94, verdict: "pass" },
    ],
  },
  {
    part: "washer",
    verdict: "KO",
    inspectionId: "c915-7a2e",
    counts: { total: 3, ok: 2, ko: 1, rework: 0 },
    detections: [
      { className: "washer", x: 106, y: 56, width: 188, height: 188, confidence: 0.95, verdict: "pass" },
      { className: "crack", x: 226, y: 102, width: 48, height: 36, confidence: 0.91, verdict: "fail" },
    ],
  },
  {
    part: "cap",
    verdict: "OK",
    inspectionId: "d40b-e63c",
    counts: { total: 4, ok: 3, ko: 1, rework: 0 },
    detections: [
      { className: "cap", x: 108, y: 58, width: 184, height: 184, confidence: 0.97, verdict: "pass" },
      { className: "thread", x: 172, y: 122, width: 56, height: 56, confidence: 0.93, verdict: "pass" },
    ],
  },
];

/**
 * A batch counter: counts since the batch was reset, so it only goes up
 * within a batch. The stack starts at zero; when the loop closes a new batch
 * starts and the counter visibly returns to zero (`rv-count-*` in the CSS).
 */
export function counterOf(values: readonly number[]): {
  readonly stack: readonly number[];
  readonly pattern: string;
} {
  const stack: number[] = [0];
  const indexes = values.map((value) => {
    if (stack.at(-1) !== value) stack.push(value);
    return stack.length - 1;
  });
  return { stack, pattern: indexes.join("") };
}

/**
 * A value that changes with the cycle, reduced to the distinct values it
 * takes and, per step, which of them shows. `pattern` names the CSS roll.
 */
export function rollOf<T>(values: readonly T[]): {
  readonly stack: readonly T[];
  readonly pattern: string;
} {
  const stack: T[] = [];
  const indexes = values.map((value) => {
    if (stack.at(-1) !== value) stack.push(value);
    return stack.length - 1;
  });
  // Closing the loop rolls forward onto a copy of the first value, then
  // swaps to the identical original: an odometer reset, never a roll back.
  if (stack.length > 1) stack.push(stack[0]);
  return { stack, pattern: indexes.join("") };
}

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
