import {
  ArchiveIcon,
  ChartLineIcon,
  CheckCircleIcon,
  DatabaseIcon,
  MonitorIcon,
  QuestionIcon,
  TreeStructureIcon,
  VideoCameraIcon,
  WarningIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import {
  formatConfidence,
  formatInteger,
  inspectionCycle,
  counterOf,
  rollOf,
  station,
  type InspectionDetection,
  type RelyMockCopy,
} from "./data";
import { IndustrialPart } from "./industrial-part";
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
 * the second flips below its own box so they never collide, and a box in the
 * right half anchors its label at its right edge so the text stays in frame.
 */
function labelPosition(box: InspectionDetection, index: number): CSSProperties {
  const top = `${((index === 0 ? box.y : box.y + box.height) / 300) * 100}%`;
  return alignEnd(box)
    ? { right: `${((400 - box.x - box.width) / 400) * 100}%`, top }
    : { left: `${(box.x / 400) * 100}%`, top };
}

/** A value that rolls to its next figure when the verdict lands (`rv-roll-*` in the CSS). */
function Roll({
  values,
  className,
}: {
  readonly values: readonly string[];
  readonly className: string;
}): JSX.Element {
  const { stack, pattern } = rollOf(values);
  return (
    <span className={`pv-roll ${className}`}>
      <span className="pv-roll-stack" data-roll={pattern}>
        {stack.map((value, index) => (
          <span className="pv-roll-item" key={index}>
            {value}
          </span>
        ))}
      </span>
    </span>
  );
}

/** A batch counter: rolls up with each verdict, back to zero when a new batch starts (`rv-count-*`). */
function Count({ values, locale }: { readonly values: readonly number[]; readonly locale: Locale }): JSX.Element {
  const { stack, pattern } = counterOf(values);
  return (
    <span className="pv-roll pv-metric-value rv-mono">
      <span className="pv-roll-stack" data-count={pattern}>
        {stack.map((value) => (
          <span className="pv-roll-item" key={value}>
            {formatInteger(locale, value)}
          </span>
        ))}
      </span>
    </span>
  );
}

// One idea: the station as the operator sees it, in floating pieces: parts pass the camera,
// the boxes draw, the robot gives the verdict and the history takes the new row.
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
  ];
  const countLabels = {
    total: preview.total,
    ok: preview.ok,
    ko: preview.ko,
    rework: preview.rework,
  };
  const verdictLabel = (verdict: "OK" | "KO"): string =>
    verdict === "OK" ? preview.ok : preview.ko;
  // Newest first, then the same four again: when the loop wraps, the list looks identical.
  const historyRows = [...inspectionCycle].reverse();

  return (
    <div aria-label={label} className="mock-rely-v2 rv-stage" role="img">
      <div className="pv">
        {/* The app window, in its soft grey Arc-like frame: rail, main card and footer band */}
        <div className="pv-window">
          {/* Station chrome, flat inside the window: the rail (station-chrome.tsx) */}
          <div className="pv-rail">
            <RelyLogo className="pv-logo" />
            <ul className="pv-nav">
              {navItems.map(({ key, icon: Icon, label: itemLabel, active }) => (
                <li
                  className="pv-nav-item"
                  data-active={active ? "" : undefined}
                  key={key}
                >
                  <Icon className="pv-nav-icon" weight="fill" />
                  <span>{itemLabel}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Level 1: the main card, views and info panel side by side (station-previewer.tsx) */}
          <div className="pv-card">
            <div className="pv-views">
              <div className="pv-image">
                {inspectionCycle.map((step, slot) => (
                  <div
                    className="pv-frame rv-slot"
                    data-slot={slot}
                    key={step.inspectionId}
                  >
                    <IndustrialPart kind={step.part} />
                    <svg
                      aria-hidden="true"
                      className="pv-boxes"
                      preserveAspectRatio="none"
                      viewBox="0 0 400 300"
                    >
                      {step.detections.map((box, index) => (
                        <g
                          className="pv-box"
                          data-box={index}
                          data-verdict={box.verdict}
                          key={box.className}
                        >
                          <rect className="rv-box-halo" height={box.height} pathLength={1} width={box.width} x={box.x} y={box.y} />
                          <rect className="rv-box-outline" height={box.height} pathLength={1} width={box.width} x={box.x} y={box.y} />
                          <rect className="rv-box-color" height={box.height} pathLength={1} width={box.width} x={box.x} y={box.y} />
                        </g>
                      ))}
                    </svg>
                    {step.detections.map((box, index) => (
                      <span
                        className="pv-box-label rv-mono"
                        data-align={alignEnd(box) ? "end" : "start"}
                        data-box={index}
                        data-place={index === 0 ? "above" : "below"}
                        data-verdict={box.verdict}
                        key={box.className}
                        style={labelPosition(box, index)}
                      >
                        {preview.classes[box.className]} (
                        {formatConfidence(box.confidence)})
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <span className="pv-chip">
                <VideoCameraIcon className="pv-chip-icon" weight="fill" />
                {preview.view}
              </span>
            </div>

            <div className="pv-info">
              <div className="pv-semaphore">
                <RobotSemaphore
                  faces={inspectionCycle.map((step) => step.verdict)}
                />
              </div>
              <div className="pv-sections">
                <div className="pv-facts">
                  <p className="pv-recipe">
                    <TreeStructureIcon className="pv-icon" weight="fill" />
                    <span>{station.recipe}</span>
                    <span>{station.version}</span>
                  </p>
                  <Roll
                    className="pv-element rv-mono"
                    values={inspectionCycle.map((step) => step.inspectionId)}
                  />
                  <div className="pv-fact">
                    <span className="pv-swap">
                      {inspectionCycle.map((step, slot) => (
                        <span
                          className="rv-verdict"
                          data-slot={slot}
                          key={step.inspectionId}
                        >
                          {step.verdict === "OK" ? (
                            <CheckCircleIcon className="pv-icon pv-tone-ok" />
                          ) : (
                            <WarningIcon className="pv-icon pv-tone-ko" />
                          )}
                        </span>
                      ))}
                    </span>
                    <span className="pv-fact-label">{preview.defects}</span>
                    <span className="pv-fact-value pv-swap">
                      {inspectionCycle.map((step, slot) => (
                        <span
                          className="rv-verdict"
                          data-slot={slot}
                          key={step.inspectionId}
                        >
                          {
                            step.detections.filter(
                              (box) => box.verdict === "fail",
                            ).length
                          }
                        </span>
                      ))}
                    </span>
                  </div>
                  <div className="pv-fact">
                    <ArchiveIcon className="pv-icon" />
                    <span className="pv-fact-label">{preview.batch}</span>
                    <span className="pv-fact-value">{station.batch}</span>
                  </div>
                </div>

                <div className="pv-summary">
                  <div className="pv-tabs">
                    <span className="pv-tab">{preview.tabs.today}</span>
                    <span className="pv-tab">{preview.tabs.lastHour}</span>
                    <span className="pv-tab" data-active="">
                      {preview.tabs.sinceReset}
                    </span>
                  </div>
                  <div className="pv-metrics">
                    {countKeys.map((key) => (
                      <div
                        className="pv-metric"
                        data-active={
                          key === "ok" || key === "ko"
                            ? inspectionCycle
                                .map((step) =>
                                  step.verdict.toLowerCase() === key
                                    ? "1"
                                    : "0",
                                )
                                .join("")
                            : undefined
                        }
                        data-metric={key}
                        key={key}
                      >
                        <span className="pv-metric-label">
                          {key === "total" ? null : (
                            <span className="pv-dot" data-metric={key} />
                          )}
                          {countLabels[key]}
                          {key === "total" ? (
                            <span className="pv-counter-reset">{preview.counterReset}</span>
                          ) : null}
                        </span>
                        <Count
                          locale={locale}
                          values={inspectionCycle.map((step) => step.counts[key])}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer band: guide under the rail, host telemetry at the end (station-host-stats-bar.tsx) */}
          <div className="pv-footer">
            <span className="pv-help" title={preview.help}>
              <QuestionIcon className="pv-icon" weight="bold" />
            </span>
            <div className="pv-stats">
              {station.telemetry.map((stat) => (
                <span className="pv-stat" key={stat.label}>
                  <span className="pv-stat-label">{stat.label}</span>
                  <span className="pv-stat-value rv-mono" data-tone={stat.tone}>
                    {stat.value}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Level 3, outside the window and over it: what the detector found on this part, written line by line */}
        <div className="pv-float pv-detect">
          <div className="pv-float-head">
            {preview.detections}
            <span className="pv-float-sub">{preview.view}</span>
          </div>
          <div className="pv-detect-body">
            {inspectionCycle.map((step, slot) => (
              <dl
                className="pv-detect-lines"
                data-slot={slot}
                key={step.inspectionId}
              >
                {step.detections.map((box, line) => (
                  <div className="pv-line" data-line={line} key={box.className}>
                    <dt>
                      <span
                        className="pv-dot"
                        data-metric={box.verdict === "pass" ? "ok" : "ko"}
                      />
                      {preview.classes[box.className]}
                    </dt>
                    <dd className="rv-mono">
                      {formatConfidence(box.confidence)}
                    </dd>
                  </div>
                ))}
                <div className="pv-line" data-line={step.detections.length}>
                  <dt>{preview.verdict}</dt>
                  <dd>
                    <span className="pv-badge" data-verdict={step.verdict}>
                      {verdictLabel(step.verdict)}
                    </span>
                  </dd>
                </div>
              </dl>
            ))}
          </div>
        </div>

        {/* Level 2, outside the window and over it: the history; each new part enters at the top and pushes the rest down */}
        <div className="pv-float pv-history">
          <div className="pv-float-head">{preview.history.title}</div>
          <div className="pv-history-cols">
            <span>{preview.history.id}</span>
            <span>{preview.history.recipe}</span>
            <span>{preview.history.result}</span>
          </div>
          <div className="pv-history-window">
            <div className="pv-history-list">
              {[...historyRows, ...historyRows].map((step, index) => (
                <div
                  className="pv-history-row"
                  key={`${step.inspectionId}-${index}`}
                >
                  <span className="rv-mono">{step.inspectionId}</span>
                  <span className="pv-history-recipe">{station.recipe}</span>
                  <span className="pv-badge" data-verdict={step.verdict}>
                    {verdictLabel(step.verdict)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
