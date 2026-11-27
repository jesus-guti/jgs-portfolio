/**
 * Made-up numbers for the Safe dashboard mock. Labels live in the dictionaries
 * (`safeCase.dashboardMock`); only values, cameras and times live here.
 */

/** Events per zone, split into the three PPE series: helmet, vest, harness. */
export const zoneEvents: readonly (readonly [number, number, number])[] = [
  [14, 22, 6],
  [11, 17, 4],
  [8, 12, 9],
  [19, 9, 3],
];
export const zoneScaleMax = 45;
export const zoneTicks = [0, 15, 30, 45] as const;

/** Events per day, Monday to Sunday. */
export const dailyEvents: readonly number[] = [42, 38, 51, 47, 63, 22, 18];
export const dailyScaleMax = 75;
export const dailyTicks = [0, 25, 50, 75] as const;

/** PPE compliance: people detected wearing all required equipment. */
export const ppeCompliance = { compliant: 1284, detected: 1476 } as const;

/** Open alerts, newest first. `severity` maps to Safe's severity colours. */
export const openAlerts = [
  { time: "07:42", camera: "CAM-04", severity: "high" },
  { time: "07:31", camera: "CAM-11", severity: "medium" },
  { time: "07:18", camera: "CAM-02", severity: "low" },
] as const;

/** Risk index out of 100, drawn on Safe's 10 / 20 / 30 / 40 category bar. */
export const riskIndex = 9.02;
export const riskBands = [10, 20, 30, 40] as const;
