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
  formatInteger,
  cameraViews,
  historyRows,
  inspectionViews,
  station,
  type RelyMockCopy,
} from "./data";
import { CameraPhoto } from "./camera-photo";
import { RelyLogo } from "./rely-logo";
import { RobotSemaphore } from "./robot-semaphore";
import "./rely-v2-mock.css";

type PreviewerMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

const countMax = { total: 4, ok: 3, ko: 1, rework: 0 } as const;
const countKeys = ["total", "ok", "ko", "rework"] as const;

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
                {inspectionViews.map(({ view, camera }, slot) => (
                  <div className="pv-frame rv-slot" data-slot={slot} key={view.name}>
                    <div className="pv-photo" style={{ "--photo-ratio": 480 / view.height } as CSSProperties}>
                      <CameraPhoto
                        alt={preview.cameraViews[slot]}
                        priority={slot === 0}
                        sizes="(max-width: 719px) 82vw, 480px"
                        view={view}
                      />
                      <svg aria-hidden="true" className="pv-boxes" viewBox={`0 0 480 ${view.height}`}>
                        {view.detections.map(({ kind, bounds: [x, y, width, height] }, index) => {
                          const geometry = { x, y, width, height, pathLength: 1 };
                          return (
                            <g className="pv-box" data-kind={kind} key={index} style={{ "--box-delay": `${index * 0.18}s` } as CSSProperties}>
                              <rect className="rv-box-halo" {...geometry} />
                              <rect className="rv-box-outline" {...geometry} />
                              <rect className="rv-box-color" {...geometry} />
                            </g>
                          );
                        })}
                      </svg>
                      {view.detections.map(({ kind, bounds: [x, y, width, height], label }, index) => (
                        <span
                          className="pv-box-label rv-mono"
                          data-align={x + width / 2 > 240 ? "end" : "start"}
                          data-kind={kind}
                          data-place={label}
                          key={index}
                          style={{
                            "--box-delay": `${index * 0.18}s`,
                            left: `${(x + (x + width / 2 > 240 ? width : 0)) / 4.8}%`,
                            top: `${(y + (label === "below" ? height : 0)) / view.height * 100}%`,
                          } as CSSProperties}
                        >
                          {preview.classes[kind]}
                        </span>
                      ))}
                    </div>
                    <span className="pv-chip">
                      <VideoCameraIcon className="pv-chip-icon" weight="fill" />
                      {preview.camera} {camera}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pv-cameras" aria-hidden="true">
                {cameraViews.map((view, slot) => (
                  <div className="pv-camera" data-slot={slot} key={view.name}>
                    <CameraPhoto alt="" sizes="90px" thumbnail view={view} />
                    <span>{slot + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pv-info">
              <div className="pv-semaphore">
                <RobotSemaphore faces={["KO", "OK"]} />
              </div>
              <div className="pv-sections">
                <div className="pv-facts">
                  <p className="pv-recipe">
                    <TreeStructureIcon className="pv-icon" weight="fill" />
                    <span>{station.recipe}</span>
                    <span>{station.version}</span>
                  </p>
                  <span className="pv-element rv-mono pv-swap">
                    {inspectionViews.map(({ view, id }, slot) => (
                      <span className="pv-reading" data-slot={slot} key={view.name}>{id}</span>
                    ))}
                  </span>
                  <div className="pv-fact">
                    <span className="pv-swap">
                      <WarningIcon className="pv-icon pv-tone-ko pv-inspection-ko" />
                      <CheckCircleIcon className="pv-icon pv-tone-ok pv-inspection-ok" />
                    </span>
                    <span className="pv-fact-label">{preview.defects}</span>
                    <span className="pv-fact-value pv-swap">
                      {inspectionViews.map(({ view, defects }, slot) => (
                        <span className="pv-reading" data-slot={slot} key={view.name}>{defects}</span>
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
                        <span className="pv-roll pv-metric-value rv-mono">
                          <span className="pv-roll-stack" data-count={key}>
                            {Array.from({ length: countMax[key] + 1 }, (_, value) => (
                              <span className="pv-roll-item" key={value}>{formatInteger(locale, value)}</span>
                            ))}
                          </span>
                        </span>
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
          </div>
          <div className="pv-detect-body">
            {inspectionViews.map(({ view, verdict, camera }, slot) => (
              <dl className="pv-detect-lines" data-slot={slot} key={view.name}>
                <div className="pv-line">
                  <dt>{preview.camera} {camera}</dt>
                  <dd><span className="pv-badge" data-verdict={verdict}>{verdict === "KO" ? preview.ko : preview.ok}</span></dd>
                </div>
                {view.detections.map(({ kind }, index) => (
                  <div className="pv-line" key={index}>
                    <dt><span className="pv-dot pv-detection-dot" data-kind={kind} />{preview.classes[kind]}</dt>
                  </div>
                ))}
                {view.detections.length === 0 ? <div className="pv-line"><dt>{preview.noDefects}</dt></div> : null}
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
              {historyRows.map(({ id, verdict }) => (
                <div
                  className="pv-history-row"
                  key={id}
                >
                  <span className="rv-mono">{id}</span>
                  <span className="pv-history-recipe">{station.recipe}</span>
                  <span className="pv-badge" data-verdict={verdict}>
                    {verdict === "KO" ? preview.ko : preview.ok}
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
