/**
 * Invented data for the Rely Cloud mocks. No customer, part, plant or person
 * is real; the only real name is the portfolio owner shown as the signed-in
 * user. Translatable words live in the dictionaries under `relyCloudCase`.
 */

export const user = { name: "Jesús Gutiérrez", initials: "JG" } as const;

export const project = "DemoAcabados";
export const dataset = "superficie_defectos";

export const datasetStats = { images: 428, labels: 1312 } as const;

/** Class index (0-based) → CSS colour slot `--rc-class-<n+1>`. */
export type ClassIndex = 0 | 1 | 2 | 3;

/** Box in the thumbnail's 100×100 space. */
export type Box = {
  readonly cls: ClassIndex;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};

export type Thumbnail = {
  readonly id: string;
  /** Grain direction of the invented steel texture. */
  readonly grain: "horizontal" | "vertical" | "speckle";
  /** Base grey, `--rc-steel-<tone>`. */
  readonly tone: 1 | 2 | 3 | 4;
  readonly seed: number;
  /** A dark band where the part ends inside the frame. */
  readonly edge?: "left" | "right";
  /** Defect strokes and blobs, in 100×100 space. */
  readonly marks: readonly string[];
  readonly boxes: readonly Box[];
  readonly validation?: boolean;
};

export const thumbnails: readonly Thumbnail[] = [
  {
    id: "t1",
    grain: "horizontal",
    tone: 2,
    seed: 3,
    marks: ["M20 50 Q40 48 70 50", "M58 30 l4 1"],
    boxes: [{ cls: 0, x: 16, y: 42, w: 60, h: 16 }],
  },
  {
    id: "t2",
    grain: "horizontal",
    tone: 1,
    seed: 7,
    edge: "left",
    marks: ["M22 52 Q50 46 88 50", "M40 30 q10 -4 22 -1"],
    boxes: [{ cls: 0, x: 18, y: 46, w: 70, h: 8 }],
  },
  {
    id: "t3",
    grain: "speckle",
    tone: 1,
    seed: 11,
    marks: ["M46 40 l3 10", "M52 44 l2 9"],
    boxes: [{ cls: 1, x: 40, y: 36, w: 20, h: 24 }],
    validation: true,
  },
  {
    id: "t4",
    grain: "horizontal",
    tone: 3,
    seed: 5,
    marks: ["M50 46 l2 7", "M70 48 q5 -3 9 1 q-3 4 -9 -1"],
    boxes: [
      { cls: 1, x: 44, y: 40, w: 14, h: 16 },
      { cls: 2, x: 64, y: 40, w: 22, h: 16 },
    ],
  },
  {
    id: "t5",
    grain: "vertical",
    tone: 2,
    seed: 13,
    edge: "right",
    marks: ["M30 30 Q34 60 26 84", "M30 54 q6 2 8 8"],
    boxes: [{ cls: 3, x: 20, y: 26, w: 24, h: 62 }],
    validation: true,
  },
  {
    id: "t6",
    grain: "speckle",
    tone: 4,
    seed: 17,
    marks: ["M36 58 l6 -4", "M54 52 l7 4"],
    boxes: [{ cls: 1, x: 32, y: 46, w: 34, h: 18 }],
  },
  {
    id: "t7",
    grain: "horizontal",
    tone: 3,
    seed: 19,
    edge: "left",
    marks: ["M24 48 Q56 42 92 46", "M26 56 Q54 54 80 58"],
    boxes: [{ cls: 0, x: 20, y: 40, w: 74, h: 10 }],
    validation: true,
  },
  {
    id: "t8",
    grain: "vertical",
    tone: 1,
    seed: 23,
    marks: ["M48 40 q4 6 0 12 q-4 6 2 12"],
    boxes: [{ cls: 3, x: 40, y: 34, w: 18, h: 36 }],
  },
];

export type ModelStatus = "training" | "validated" | "failed" | "imported";

export type ModelRow = {
  readonly name: string;
  readonly status: ModelStatus;
  /** ISO date, formatted per locale. */
  readonly created: string;
  readonly base: string;
  readonly epochs: number;
  /** Finished and not yet reviewed: the accent dot. */
  readonly isNew?: boolean;
};

export const models: readonly ModelRow[] = [
  {
    name: "superficie_v6",
    status: "training",
    created: "2023-11-27",
    base: "yolov8m.pt",
    epochs: 1000,
  },
  {
    name: "superficie_v5",
    status: "validated",
    created: "2023-11-21",
    base: "yolov8m.pt",
    epochs: 300,
    isNew: true,
  },
  {
    name: "superficie_v4",
    status: "validated",
    created: "2023-11-14",
    base: "yolov8s.pt",
    epochs: 300,
  },
  {
    name: "superficie_v3",
    status: "failed",
    created: "2023-11-08",
    base: "yolov8s.pt",
    epochs: 150,
  },
  {
    name: "base_acabados",
    status: "imported",
    created: "2023-10-30",
    base: "yolov8n.pt",
    epochs: 100,
  },
];

export const training = {
  model: "27112023_superficie_v6",
  name: "superficie_v6",
  base: "yolov8m.pt",
  epoch: 128,
  totalEpochs: 1000,
} as const;

/**
 * Invented validation error for epochs 1…128: a fast drop, one spike near
 * epoch 24 and a slow, slightly noisy tail. Deterministic, so server and
 * build render the same curve.
 */
export const validationError: readonly number[] = Array.from(
  { length: training.epoch },
  (_, index) => {
    const epoch = index + 1;
    const decay = 0.8 + 6.4 * Math.exp(-epoch / 14);
    const noise = 0.35 * Math.sin(epoch * 1.7) * Math.exp(-epoch / 60);
    const spike = epoch === 24 ? 6.2 : epoch === 25 ? 1.4 : 0;
    return Math.max(0.5, decay + noise + spike);
  },
);

export const chartMax = 12;

/** Labeller: one 160×100 image with four boxes; boxes 2 and 3 overlap. */
export const labellerImage = { id: "IMG-04817", index: 2, total: 5 } as const;

export type LabellerBox = Box & { readonly selected?: boolean };

export const labellerBoxes: readonly LabellerBox[] = [
  { cls: 0, x: 14, y: 30, w: 56, h: 15 },
  { cls: 1, x: 90, y: 20, w: 24, h: 26 },
  { cls: 2, x: 102, y: 34, w: 36, h: 30, selected: true },
  { cls: 3, x: 38, y: 60, w: 30, h: 28 },
];

export const labellerMarks: readonly string[] = [
  "M18 38 Q40 35 66 38",
  "M24 40 l10 -1",
  "M97 28 l3 9",
  "M104 26 l2 7",
  "M108 44 q10 -6 18 2 q8 8 -4 12 q-12 4 -14 -14",
  "M44 64 l6 6 l-3 6 l8 6 l-2 4",
];
