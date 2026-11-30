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

export type DetectionClass = "ojo" | "union_fria" | "falta_llenado_6375" | "defecto_superficial";

type PhotoDetection = {
  readonly kind: DetectionClass;
  /** Bounds on the 480px-wide photo, before the image is fitted in its frame. */
  readonly bounds: readonly [x: number, y: number, width: number, height: number];
  readonly label: "above" | "above-start" | "below" | "inside";
};

export type CameraView = {
  readonly name: string;
  readonly height: number;
  readonly maxWidth: 800 | 1200;
  readonly detections: readonly PhotoDetection[];
};

export const cameraViews: readonly CameraView[] = [
  {
    name: "vista-1-frontal-ovalo", height: 535, maxWidth: 1200,
    detections: [
      { kind: "ojo", bounds: [241, 240, 40, 38], label: "above" },
      { kind: "ojo", bounds: [239, 290, 49, 47], label: "above-start" },
      { kind: "ojo", bounds: [239, 345, 47, 43], label: "above-start" },
      { kind: "union_fria", bounds: [230, 387, 84, 27], label: "below" },
    ],
  },
  {
    name: "vista-2-boca-superior", height: 463, maxWidth: 1200,
    detections: [
      { kind: "ojo", bounds: [337, 71, 42, 42], label: "above" },
      { kind: "union_fria", bounds: [20, 232, 73, 64], label: "above" },
      { kind: "falta_llenado_6375", bounds: [47, 315, 47, 48], label: "inside" },
      { kind: "union_fria", bounds: [61, 379, 64, 42], label: "below" },
    ],
  },
  {
    name: "vista-3-boca-lateral", height: 360, maxWidth: 1200,
    detections: [
      { kind: "union_fria", bounds: [176, 27, 117, 49], label: "below" },
      { kind: "ojo", bounds: [365, 236, 45, 43], label: "above" },
    ],
  },
  {
    name: "vista-4-ranura-u", height: 633, maxWidth: 800,
    detections: [
      { kind: "union_fria", bounds: [29, 316, 70, 67], label: "above" },
    ],
  },
  {
    name: "vista-5-taladros", height: 523, maxWidth: 1200,
    detections: [
      { kind: "ojo", bounds: [192, 49, 52, 45], label: "above" },
      { kind: "ojo", bounds: [195, 148, 52, 44], label: "above" },
      { kind: "ojo", bounds: [197, 292, 54, 47], label: "above" },
      { kind: "defecto_superficial", bounds: [415, 63, 47, 108], label: "above" },
    ],
  },
];

const goodViews: readonly CameraView[] = [
  { name: "ok-1", height: 633, maxWidth: 1200, detections: [] },
  { name: "ok-2", height: 633, maxWidth: 1200, detections: [] },
  { name: "ok-3", height: 463, maxWidth: 1200, detections: [] },
];

export const inspections = [
  { id: "a7c3-91f0", verdict: "KO", views: cameraViews },
  { id: "b2e8-04d7", verdict: "OK", views: goodViews.slice(0, 1) },
  { id: "c915-7a2e", verdict: "OK", views: goodViews.slice(1, 2) },
  { id: "d40b-e63c", verdict: "OK", views: goodViews.slice(2) },
] as const;

export const historyRows = [
  ...inspections.toReversed(),
  { id: "e382-0bc1", verdict: "OK" },
  { id: "1a09-e23b", verdict: "OK" },
  { id: "61d0-8cd5", verdict: "OK" },
  { id: "302d-9f07", verdict: "OK" },
] as const;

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
  referenceScore: 0.91,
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
