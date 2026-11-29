import { useId, type JSX } from "react";

import "./robot-semaphore.css";

export type RobotStatus = "OK" | "KO" | "REWORK";

const eyeModifier: Record<RobotStatus, string> = {
  OK: "",
  KO: " rv-eye-x",
  REWORK: " rv-eye-half",
};

const mouthModifier: Record<RobotStatus, string> = {
  OK: "rv-mouth-chevron",
  KO: "rv-mouth-frown",
  REWORK: "rv-mouth-neutral",
};

type RobotSemaphoreProperties = {
  /**
   * One face per slot of the inspection cycle. Slot 0 is the static face
   * (reduced motion); the rest switch on the verdict, in step with the previewer.
   */
  readonly faces: readonly RobotStatus[];
};

// One idea: the station's robot from hub/ui (station-robot-semaphore), a CRT face that reads the verdict.
export function RobotSemaphore({ faces }: RobotSemaphoreProperties): JSX.Element {
  const noiseId = `${useId().replace(/:/g, "")}-noise`;

  return (
    <div aria-hidden="true" className="rv-robot">
      <div className="rv-robot-monitor">
        <div className="rv-robot-screen">
          <div className="rv-robot-screen-bg" />
          {faces.map((status, slot) => (
            <div
              className="rv-robot-state rv-verdict"
              data-slot={slot}
              data-status={status}
              key={`face-${slot}`}
            >
              <div className="rv-robot-glow" />
              <div className="rv-robot-face">
                <div className="rv-robot-eyes">
                  <div className={`rv-robot-eye${eyeModifier[status]}`} />
                  <div className={`rv-robot-eye${eyeModifier[status]}`} />
                </div>
                <div className={`rv-robot-mouth ${mouthModifier[status]}`} />
              </div>
            </div>
          ))}
          {/* tv-noise.tsx paints random pixels on a canvas; here an SVG turbulence that hops. */}
          <svg className="rv-robot-noise" preserveAspectRatio="none" viewBox="0 0 200 150">
            <filter id={noiseId}>
              <feTurbulence baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" type="fractalNoise" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect filter={`url(#${noiseId})`} height="150" width="200" />
          </svg>
          <div className="rv-robot-scanlines" />
          <div className="rv-robot-bulge" />
          <div className="rv-robot-vignette" />
          <div className="rv-robot-glass" />
          <div className="rv-robot-flicker" />
        </div>
        {faces.map((status, slot) => (
          <div
            className="rv-robot-ring rv-verdict"
            data-slot={slot}
            data-status={status}
            key={`ring-${slot}`}
          >
            {status === "KO" ? <div className="rv-robot-ring-pulse" /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
