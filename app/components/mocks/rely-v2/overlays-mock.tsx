import { useId, type CSSProperties, type JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import { cameraViews, formatScore, overlayDetections, type CameraView, type DetectionClass, type RelyMockCopy } from "./data";
import { CameraPhoto } from "./camera-photo";
import "./rely-v2-mock.css";

type OverlaysMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

/** Label dot off; confidence, dashed ROI and dashed human on. The preview follows them. */
const switches = [false, true, true, true] as const;

type OverlayBox = {
  readonly key: "roi" | "ojo" | "union_fria" | "human";
  readonly kind?: DetectionClass;
  /** On the 480×535 camera frame. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Where the label hangs: inside the bottom-right corner, above or below the box. */
  readonly place: "inside-end" | CameraView["detections"][number]["label"];
};

const boxes: readonly OverlayBox[] = [
  { key: "roi", x: 24, y: 18, width: 432, height: 474, place: "inside-end" },
  ...cameraViews[0].detections.map(({ kind, bounds: [x, y, width, height], label }) => ({
    key: kind === "ojo" ? "ojo" as const : "union_fria" as const,
    kind,
    x, y, width, height, place: label,
  })),
  { key: "human", x: 151, y: 23, width: 218, height: 93, place: "below" },
];

function labelPosition(box: OverlayBox): CSSProperties {
  const percentX = (value: number): string => `${(value / 480) * 100}%`;
  const percentY = (value: number): string => `${(value / 535) * 100}%`;
  if (box.place === "inside-end") {
    return { right: percentX(480 - box.x - box.width), bottom: percentY(535 - box.y - box.height) };
  }
  return { [box.kind ? "--label-x" : "left"]: percentX(box.x), top: percentY(box.place === "below" ? box.y + box.height : box.y) };
}

// One idea: the operator decides what is painted on top of the image; here it is drawn box by box.
export function OverlaysMock({ copy, label, locale }: OverlaysMockProperties): JSX.Element {
  const { overlays } = copy;
  const base = useId().replace(/:/g, "");
  const labels = {
    roi: overlays.roi,
    ojo: `${copy.preview.classes.ojo} ${formatScore(locale, overlayDetections.referenceScore)}`,
    union_fria: copy.preview.classes.union_fria,
    human: overlays.human,
  };

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <div className="ov">
        <div className="ov-title">{overlays.title}</div>
        <div className="ov-stage">
          <div className="ov-image">
            <CameraPhoto alt={copy.preview.cameraViews[0]} lazy sizes="(max-width: 719px) 82vw, 420px" view={cameraViews[0]} />
            {/* Each box shows through a mask whose solid stroke draws round it, so dashed boxes draw too */}
            <svg aria-hidden="true" className="ov-boxes" preserveAspectRatio="none" viewBox="0 0 480 535">
              <defs>
                {boxes.map((box, index) => !box.kind && (
                  <mask
                    height="535"
                    id={`${base}-${index}`}
                    key={index}
                    maskUnits="userSpaceOnUse"
                    width="480"
                    x="0"
                    y="0"
                  >
                    <rect
                      className="ov-draw"
                      data-box={box.key}
                      height={box.height}
                      pathLength={1}
                      width={box.width}
                      x={box.x}
                      y={box.y}
                    />
                  </mask>
                ))}
              </defs>
              {boxes.map((box, index) => (
                box.kind ? (
                  <g className="pv-box" data-kind={box.kind} key={index}>
                    <rect className="rv-detection-rect" height={box.height} pathLength={1} width={box.width} x={box.x} y={box.y} />
                  </g>
                ) : (
                  <g
                    className="ov-box"
                    data-box={box.key}
                    data-kind={box.kind}
                    key={index}
                    mask={`url(#${base}-${index})`}
                  >
                    <rect vectorEffect="non-scaling-stroke" height={box.height} width={box.width} x={box.x} y={box.y} />
                  </g>
                )
              ))}
            </svg>
            {boxes.map((box, index) => (
              <span
                className={box.kind ? "rv-detection-label" : "ov-label rv-mono"}
                data-box={box.key}
                data-kind={box.kind}
                data-place={box.place}
                key={index}
                style={labelPosition(box)}
              >
                {labels[box.key]}
              </span>
            ))}
          </div>
        </div>
        <ul className="ov-settings">
          {overlays.settings.map((setting, index) => (
            <li className="ov-setting" key={setting.label}>
              <span className="ov-setting-label">{setting.label}</span>
              <span className="ov-setting-desc">{setting.description}</span>
              <span className="ov-switch" data-on={switches[index] ? "" : undefined} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
