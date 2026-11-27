/**
 * Invented seed for the Loadzone mocks: proper names and numbers only.
 * No real club, Player or staff member. Valle Norte and Martín Vega match the
 * Streak Cromo at the top of the case study.
 */

export const PRODUCT_NAME = "Loadzone";

export const CLUB = {
  name: "CD Valle Norte",
  league: "3ª RFEF",
  user: "Jesús Gutiérrez",
  userInitials: "JG",
} as const;

export type Risk = "low" | "moderate" | "high";

export type WellnessRow = {
  readonly name: string;
  /** null = the Player has not answered yet; the cell stays empty. */
  readonly entry: {
    readonly recovery: number; // 0–10
    readonly energy: number; // 1–5
    readonly soreness: number; // 1–5
    readonly sleepHours: number;
    readonly sleepQuality: number; // 1–5
    readonly rpe: number | null; // 0–10, post session
    readonly risk: Risk;
  } | null;
};

/** Club wellness limits (staff settings): alert at or below. Energy and soreness use fixed scale tones. */
export const LIMITS = { recovery: 4, sleepHours: 6 } as const;

export const WELLNESS_ROWS: readonly WellnessRow[] = [
  {
    name: "Martín Vega",
    entry: { recovery: 8, energy: 4, soreness: 1, sleepHours: 8, sleepQuality: 4, rpe: 4, risk: "low" },
  },
  {
    name: "Hugo Llano",
    entry: { recovery: 7, energy: 4, soreness: 2, sleepHours: 7.5, sleepQuality: 4, rpe: 5, risk: "low" },
  },
  {
    name: "Iker Salas",
    entry: { recovery: 4, energy: 2, soreness: 4, sleepHours: 5.5, sleepQuality: 2, rpe: 9, risk: "high" },
  },
  {
    name: "Dani Cuesta",
    entry: { recovery: 5, energy: 3, soreness: 3, sleepHours: 7, sleepQuality: 3, rpe: 7, risk: "moderate" },
  },
  { name: "Pablo Ruiz", entry: null },
];

export const PLAYER = {
  firstName: "Martín",
  initials: "MV",
  streak: 36,
  questions: 5,
  answered: 0,
  /** Unset slider: the readout shows the midpoint in grey until the Player touches it. */
  readout: 5,
} as const;

export const EXERCISE = {
  durationMinutes: 15,
  widthMeters: 20,
  lengthMeters: 30,
  players: 6,
} as const;

/** Player shown on the injuries tab (the high-risk row of the Wellness table). */
export const INJURED_PLAYER = "Iker Salas";

/** Injury markers in the 100×220 silhouette viewBox (viewer's right = Player's left on the front). */
export const INJURY_MARKS = {
  front: [{ cx: 57.5, cy: 198, r: 6.5, count: 1, status: "closed" as const }],
  back: [{ cx: 59, cy: 130, r: 8, count: 1, status: "open" as const }],
};

/** Today's four steps (step-config.ts); the last one still to do. */
export const SETUP_DONE = [true, true, true, false] as const;
