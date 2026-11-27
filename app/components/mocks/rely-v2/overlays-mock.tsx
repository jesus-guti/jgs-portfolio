import type { JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import { formatScore, overlayDetections, type RelyMockCopy } from "./data";
import { PartIllustration } from "./part-illustration";
import "./rely-v2-mock.css";

type OverlaysMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

/** Label dot off; confidence, dashed ROI and dashed human on. The preview follows them. */
const switches = [false, true, true, true] as const;

// One idea: the operator decides what is painted on top of the image.
export function OverlaysMock({
  copy,
  label,
  locale,
}: OverlaysMockProperties): JSX.Element {
  const { overlays } = copy;

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <div className="ov">
        <div className="ov-title">{overlays.title}</div>
        <div className="ov-stage">
          <div className="ov-image">
            <PartIllustration pore />
            <div className="ov-roi">
              <span className="rv-box-label rv-mono">{overlays.roi}</span>
            </div>
            <div className="rv-box ov-defect">
              <span className="rv-box-label rv-mono">
                {overlays.defect} {formatScore(locale, overlayDetections.defectScore)}
              </span>
            </div>
            <div className="rv-box ov-human">
              <span className="rv-box-label rv-mono">
                {overlays.human}
              </span>
            </div>
          </div>
        </div>
        <ul className="ov-settings">
          {overlays.settings.map((setting, index) => (
            <li className="ov-setting" key={setting.label}>
              <span className="ov-setting-label">{setting.label}</span>
              <span className="ov-setting-desc">{setting.description}</span>
              <span
                className="ov-switch"
                data-on={switches[index] ? "" : undefined}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
