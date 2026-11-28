import {
  ChartLineIcon,
  CpuIcon,
  DatabaseIcon,
  HashIcon,
  MonitorIcon,
  TreeStructureIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import {
  formatConfidence,
  formatInteger,
  inspectionCycle,
  station,
  type InspectionDetection,
  type RelyMockCopy,
} from "./data";
import { PartIllustration } from "./part-illustration";
import { RelyLogo } from "./rely-logo";
import { RobotSemaphore } from "./robot-semaphore";
import "./rely-v2-mock.css";

type PreviewerMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

const countKeys = ["total", "ok", "ko", "rework"] as const;

/** Boxes in the right half of the 400-wide frame hang their label from the right edge. */
function alignEnd(box: InspectionDetection): boolean {
  return box.x + box.width / 2 > 200;
}

/**
 * Like resolve-overlay-label-placement: the first label sits above its box,
 * the second (inside the first box) flips below its own box so they never
 * collide, and a box in the right half anchors its label at its right edge
 * so the text never runs out of the frame.
 */
function labelPosition(box: InspectionDetection, index: number): CSSProperties {
  const top = `${(index === 0 ? box.y : box.y + box.height) / 2.5}%`;
  return alignEnd(box)
    ? { right: `${(400 - box.x - box.width) / 4}%`, top }
    : { left: `${box.x / 4}%`, top };
}

// One idea: parts pass under the camera, the station draws what it detects and the robot gives the verdict.
export function PreviewerMock({
  copy,
  label,
  locale,
}: PreviewerMockProperties): JSX.Element {
  const { preview, nav } = copy;
  const navItems = [
    { key: "previewer", icon: MonitorIcon, label: nav.previewer, active: true },
    { key: "recipes", icon: TreeStructureIcon, label: nav.recipes },
    { key: "history", icon: DatabaseIcon, label: nav.history },
    { key: "analytics", icon: ChartLineIcon, label: nav.analytics },
    { key: "hardware", icon: CpuIcon, label: nav.hardware },
  ];
  const countLabels = {
    total: preview.total,
    ok: preview.ok,
    ko: preview.ko,
    rework: preview.rework,
  };

  return (
    <div aria-label={label} className="mock-rely-v2" role="img">
      <div className="pc">
        {/* Back layer: the station window */}
        <div className="pc-window">
          <div className="pc-rail">
            <RelyLogo className="pc-logo" />
            <ul className="pc-rail-list">
              {navItems.map(({ key, icon: Icon, label: itemLabel, active }) => (
                <li
                  className="pc-nav"
                  data-active={active ? "" : undefined}
                  key={key}
                >
                  <Icon size={24} weight="fill" />
                  {itemLabel}
                </li>
              ))}
            </ul>
          </div>

          <div className="pc-view">
            <span className="pc-view-tag">
              <VideoCameraIcon size={14} weight="fill" />
              {preview.view}
            </span>
            <div className="pc-image">
              {inspectionCycle.map((step, slot) => (
                <div className="pc-frame rv-slot" data-slot={slot} key={step.inspectionId}>
                  <PartIllustration variant={step.part} />
                  <svg
                    aria-hidden="true"
                    className="pc-boxes"
                    preserveAspectRatio="none"
                    viewBox="0 0 400 250"
                  >
                    {step.detections.map((box, index) => (
                      <rect
                        className="pc-box"
                        data-box={index}
                        data-verdict={box.verdict}
                        height={box.height}
                        key={box.className}
                        pathLength={1}
                        width={box.width}
                        x={box.x}
                        y={box.y}
                      />
                    ))}
                  </svg>
                  {step.detections.map((box, index) => (
                    <span
                      className="pc-box-label rv-mono"
                      data-align={alignEnd(box) ? "end" : "start"}
                      data-box={index}
                      data-place={index === 0 ? "above" : "below"}
                      data-verdict={box.verdict}
                      key={box.className}
                      style={labelPosition(box, index)}
                    >
                      {preview.classes[box.className]} ({formatConfidence(box.confidence)})
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="pc-telemetry rv-mono">
              {station.telemetry.map((stat) => (
                <span className="pc-stat" key={stat.label}>
                  <span className="pc-stat-label">{stat.label}</span>
                  <span className="pc-stat-value">{stat.value}</span>
                </span>
              ))}
              <span className="pc-online" />
            </div>
          </div>
        </div>

        {/* Front layer: the status panel, floating over the window */}
        <div className="pc-status">
          <div className="pc-robot">
            <RobotSemaphore faces={inspectionCycle.map((step) => step.verdict)} />
          </div>
          <div className="pc-meta">
            <div className="pc-meta-row">
              <TreeStructureIcon size={15} weight="fill" />
              <span className="pc-strong">{station.recipe}</span>
              <span>{station.version}</span>
            </div>
            <div className="pc-meta-row rv-mono">
              <HashIcon size={15} />
              <span className="pc-swap">
                {inspectionCycle.map((step, slot) => (
                  <span className="rv-slot rv-lag" data-slot={slot} key={step.inspectionId}>
                    {step.inspectionId}
                  </span>
                ))}
              </span>
            </div>
          </div>
          <div className="pc-counts">
            {countKeys.map((key) => (
              <div className={`pc-count pc-count-${key}`} key={key}>
                <span className="pc-count-label">
                  {key === "total" ? null : <span className={`pc-dot pc-dot-${key}`} />}
                  {countLabels[key]}
                </span>
                <span className="pc-count-value pc-swap rv-mono">
                  {inspectionCycle.map((step, slot) => (
                    <span className="rv-slot rv-lag" data-slot={slot} key={step.inspectionId}>
                      {formatInteger(locale, step.counts[key])}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Third layer: the last verdict, a small card at its own depth */}
        <div className="pc-last">
          <span className="pc-last-title">{preview.lastInspection}</span>
          <span className="pc-swap">
            {inspectionCycle.map((step, slot) => (
              <span
                className="pc-last-row rv-slot rv-lag"
                data-slot={slot}
                key={step.inspectionId}
              >
                <span className="pc-verdict" data-verdict={step.verdict}>
                  {step.verdict === "OK" ? preview.ok : preview.ko}
                </span>
                <span className="pc-last-id rv-mono">{step.inspectionId}</span>
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
