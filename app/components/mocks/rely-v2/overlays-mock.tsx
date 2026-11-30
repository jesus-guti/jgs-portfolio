import { useId, type CSSProperties, type JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import { formatScore, overlayDetections, type RelyMockCopy } from "./data";
import { flangePore, IndustrialPart } from "./industrial-part";
import "./rely-v2-mock.css";

type OverlaysMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

/** Label dot off; confidence, dashed ROI and dashed human on. The preview follows them. */
const switches = [false, true, true, true] as const;

type OverlayBox = {
  readonly key: "roi" | "defect" | "human";
  /** On the 400×300 camera frame. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Where the label hangs: inside the bottom-right corner, above or below the box. */
  readonly place: "inside-end" | "above" | "below";
};

const boxes: readonly OverlayBox[] = [
  // Region of interest: 8% in from each edge
  { key: "roi", x: 32, y: 24, width: 336, height: 252, place: "inside-end" },
  // The pore on the flange face
  {
    key: "defect",
    x: flangePore.cx - 12,
    y: flangePore.cy - 12,
    width: 24,
    height: 24,
    place: "above",
  },
  // The bottom-left bolt hole, annotated by an operator
  { key: "human", x: 138, y: 184, width: 28, height: 28, place: "below" },
];

function labelPosition(box: OverlayBox): CSSProperties {
  const percentX = (value: number): string => `${(value / 400) * 100}%`;
  const percentY = (value: number): string => `${(value / 300) * 100}%`;
  if (box.place === "inside-end") {
    return { right: percentX(400 - box.x - box.width), bottom: percentY(300 - box.y - box.height) };
  }
  return { left: percentX(box.x), top: percentY(box.place === "above" ? box.y : box.y + box.height) };
}

// One idea: the operator decides what is painted on top of the image; here it is drawn box by box.
export function OverlaysMock({ copy, label, locale }: OverlaysMockProperties): JSX.Element {
  const { overlays } = copy;
  const base = useId().replace(/:/g, "");
  const labels = {
    roi: overlays.roi,
    defect: `${overlays.defect} ${formatScore(locale, overlayDetections.defectScore)}`,
    human: overlays.human,
  };

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <div className="ov">
        <div className="ov-title">{overlays.title}</div>
        <div className="ov-stage">
          <div className="ov-image">
            <IndustrialPart kind="flange" pore />
            {/* Each box shows through a mask whose solid stroke draws round it, so dashed boxes draw too */}
            <svg aria-hidden="true" className="ov-boxes" preserveAspectRatio="none" viewBox="0 0 400 300">
              <defs>
                {boxes.map((box) => (
                  <mask
                    height="300"
                    id={`${base}-${box.key}`}
                    key={box.key}
                    maskUnits="userSpaceOnUse"
                    width="400"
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
              {boxes.map((box) => (
                <g
                  className="ov-box"
                  data-box={box.key}
                  key={box.key}
                  mask={`url(#${base}-${box.key})`}
                >
                  <rect className="rv-box-halo" height={box.height} width={box.width} x={box.x} y={box.y} />
                  <rect className="rv-box-outline" height={box.height} width={box.width} x={box.x} y={box.y} />
                  <rect className="rv-box-color" height={box.height} width={box.width} x={box.x} y={box.y} />
                </g>
              ))}
            </svg>
            {boxes.map((box) => (
              <span
                className="ov-label rv-mono"
                data-box={box.key}
                data-place={box.place}
                key={box.key}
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
