import type { JSX } from "react";

import type { Box, Thumbnail } from "./data";

type SurfaceProperties = {
  /** Unique per page: SVG filter ids are document-wide. */
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly grain: Thumbnail["grain"];
  readonly tone: Thumbnail["tone"];
  readonly seed: number;
  readonly edge?: Thumbnail["edge"];
  readonly marks: readonly string[];
  readonly boxes: readonly (Box & { readonly selected?: boolean })[];
  readonly preserveAspectRatio?: string;
};

/** Noise frequency per grain: long streaks (brushed steel) or loose specks. */
const frequency: Record<Thumbnail["grain"], string> = {
  horizontal: "0.008 0.42",
  vertical: "0.42 0.008",
  speckle: "0.55",
};

/**
 * An invented steel surface: flat grey, procedural grain, a few defect
 * strokes and the label boxes on top. Pure SVG, so it stays sharp at any
 * size and never shows a real part.
 */
export function Surface({
  id,
  width,
  height,
  grain,
  tone,
  seed,
  edge,
  marks,
  boxes,
  preserveAspectRatio = "xMidYMid slice",
}: SurfaceProperties): JSX.Element {
  const filterId = `rc-grain-${id}`;
  const edgeWidth = width * 0.12;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio={preserveAspectRatio}
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <filter
          height="100%"
          id={filterId}
          width="100%"
          x="0"
          y="0"
        >
          <feTurbulence
            baseFrequency={frequency[grain]}
            numOctaves={2}
            seed={seed}
            stitchTiles="stitch"
            type="fractalNoise"
          />
          {/* Grey ink whose alpha follows the noise: darker where it peaks. */}
          <feColorMatrix
            type="matrix"
            values={
              grain === "speckle"
                ? "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -1.7"
                : "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 -0.95"
            }
          />
        </filter>
      </defs>
      <rect className={`rc-steel-${tone}`} height={height} width={width} />
      <rect
        className="rc-grain"
        filter={`url(#${filterId})`}
        height={height}
        opacity={0.55}
        width={width}
      />
      {edge ? (
        <rect
          className="rc-edge"
          height={height}
          width={edgeWidth}
          x={edge === "left" ? 0 : width - edgeWidth}
        />
      ) : null}
      {marks.map((d) => (
        <path className="rc-mark" d={d} key={d} />
      ))}
      {boxes.map((box) => (
        <rect
          className={`rc-box rc-box--${box.cls + 1}${box.selected ? " is-selected" : ""}`}
          height={box.h}
          key={`${box.cls}-${box.x}-${box.y}`}
          width={box.w}
          x={box.x}
          y={box.y}
        />
      ))}
    </svg>
  );
}
