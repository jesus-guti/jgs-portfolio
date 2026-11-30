import {
  BellIcon,
  BroadcastIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  CaretUpDownIcon,
  ChartBarIcon,
  GearIcon,
  IdentificationCardIcon,
  StackIcon,
  MonitorIcon,
  PackageIcon,
  SlidersHorizontalIcon,
  VideoCameraIcon,
  WarningIcon,
  WrenchIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties, JSX } from "react";

import type { Locale } from "@/lib/i18n/config";

import { CameraPhoto } from "./camera-photo";
import {
  cameraViews,
  formatInteger,
  historyRows,
  inspections,
  station,
  type CameraView,
  type RelyMockCopy,
} from "./data";
import { RelyLogo } from "./rely-logo";
import { RobotSemaphore } from "./robot-semaphore";
import "./rely-v2-mock.css";

type PreviewerMockProperties = {
  readonly copy: RelyMockCopy;
  readonly label: string;
  readonly locale: Locale;
};

const [front, top, side, alternate, profile] = cameraViews;
const phases = [
  { inspection: inspections[0], cameras: [front, top, side, profile] },
  { inspection: inspections[0], cameras: [front, top, side, alternate] },
  ...inspections.slice(1).map((inspection) => ({ inspection, cameras: [inspection.views[0]] })),
];

const photoViews = [...cameraViews, ...inspections.slice(1).map(({ views }) => views[0])];

const defectClasses = ["union_fria", "falta_llenado_6375", "defecto_superficial"] as const;
const batchDefects = defectClasses.map((kind) => ({
  kind,
  count: cameraViews.flatMap(({ detections }) => detections).filter((box) => box.kind === kind).length,
}));
const defectTotal = batchDefects.reduce((sum, { count }) => sum + count, 0);

function CameraFrame({
  view,
  name,
  copy,
  priority,
}: {
  readonly view: CameraView;
  readonly name: string;
  readonly copy: RelyMockCopy["preview"];
  readonly priority: boolean;
}): JSX.Element {
  const defects = view.detections.some(({ kind }) => kind !== "ojo");
  const altIndex = photoViews.indexOf(view);
  const top = view.detections.length
    ? Math.max(0, Math.min(...view.detections.map(({ bounds: [, y], label }) => y - (label === "above" ? 36 : 8))))
    : 0;
  const bottom = view.detections.length
    ? Math.min(view.height, Math.max(...view.detections.map(({ bounds: [, y, , height], label }) => y + height + (label === "below" ? 36 : 8))))
    : view.height;
  const framing = {
    "--photo-ratio": 480 / view.height,
    "--coverage-ratio": 480 / (bottom - top),
    "--photo-focus": (top + bottom) / (2 * view.height),
  } as CSSProperties;
  return (
    <>
      <div className="pv-photo" style={framing}>
        <CameraPhoto
          alt={copy.cameraViews[altIndex]}
          priority={priority}
          sizes="(max-width: 479px) 90vw, (max-width: 699px) 47vw, 36vw"
          view={view}
        />
        <svg aria-hidden="true" className="pv-boxes" viewBox={`0 0 480 ${view.height}`}>
          {view.detections.map(({ kind, bounds: [x, y, width, height] }, index) => {
            const geometry = { x, y, width, height, pathLength: 1 };
            return (
              <g className="pv-box" data-kind={kind} key={index} style={{ "--box-delay": `${index * 0.13}s` } as CSSProperties}>
                <rect className="rv-box-halo" {...geometry} />
                <rect className="rv-box-outline" {...geometry} />
                <rect className="rv-box-color" {...geometry} />
              </g>
            );
          })}
        </svg>
        {view.detections.map(({ kind, bounds: [x, y, width, height], label }, index) => {
          const alignEnd = x + width / 2 > 240;
          return (
            <span
              className="pv-box-label rv-mono"
              data-align={alignEnd ? "end" : "start"}
              data-kind={kind}
              data-place={label}
              key={index}
              style={{
                "--box-delay": `${index * 0.13}s`,
                left: `${(x + (alignEnd ? width : 0)) / 4.8}%`,
                top: `${(y + (label === "below" ? height : 0)) / view.height * 100}%`,
              } as CSSProperties}
            >
              {copy.classes[kind]}
            </span>
          );
        })}
      </div>
      <span className="pv-chip rv-mono">
        <VideoCameraIcon weight="fill" />
        {name}
        <span className="pv-camera-result" data-verdict={defects ? "KO" : "OK"}>{defects ? copy.ko : copy.ok}</span>
      </span>
    </>
  );
}

export function PreviewerMock({ copy, label, locale }: PreviewerMockProperties): JSX.Element {
  const { preview, nav } = copy;
  const panel = preview.panel;
  return (
    <div aria-label={label} className="mock-rely-v2 rv-stage" role="img">
      <div className="pv">
        <div className="pv-window">
          <div className="pv-rail">
            <RelyLogo className="pv-logo" />
            <div className="pv-rail-group">
              <span data-current="" title={nav.previewer}><MonitorIcon weight="bold" /></span>
              <span title={nav.analytics}><ChartBarIcon weight="fill" /></span>
              <span title={nav.recipes}><StackIcon weight="fill" /></span>
            </div>
            <div className="pv-rail-group pv-rail-end">
              <span><BroadcastIcon weight="bold" /></span>
              <span><GearIcon weight="fill" /></span>
            </div>
          </div>
          <div className="pv-toolbar">
            <span className="pv-toggle"><span><WrenchIcon weight="fill" /></span></span>
            <SlidersHorizontalIcon weight="bold" />
            <time dateTime="2025-09-24T12:19">{panel.clock}</time>
          </div>
          <div className="pv-cameras-grid">
            {panel.cameras.map((name, camera) => (
              <div className="pv-camera-cell" key={name}>
                {phases.map(({ cameras }, slot) => {
                  const view = cameras[camera];
                  return (
                    <div className="pv-camera-frame" data-slot={slot} key={slot}>
                      {view ? (
                        <CameraFrame copy={preview} name={name} priority={slot === 0 && camera === 0} view={view} />
                      ) : (
                        <div className="pv-camera-empty">
                          <VideoCameraIcon />
                          <span>{name}</span>
                          <span>{panel.noImage}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="pv-info">
            <div className="pv-ref">
              <strong>REF</strong>
              <CaretRightIcon weight="bold" />
              <span className="rv-mono">{panel.reference}</span>
              <CaretUpDownIcon />
              <SlidersHorizontalIcon weight="bold" />
            </div>
            <div className="pv-panel-body">
              <span className="pv-section-chip">{panel.production}</span>
              <dl className="pv-facts">
                <dt><IdentificationCardIcon />ID</dt>
                <dd className="pv-swap">
                  {phases.map(({ inspection }, slot) => (
                    <span className="pv-reading rv-mono" data-slot={slot} key={slot}>{inspection.id}</span>
                  ))}
                </dd>
                <dt><PackageIcon />{preview.batch}</dt><dd>{station.batch}</dd>
                <dt><CalendarBlankIcon />{panel.date}</dt><dd>24/09/2025 · 12:19</dd>
                <dt><WarningIcon />{preview.defects}</dt>
                <dd className="pv-swap">
                  {phases.map(({ inspection }, slot) => (
                    <span className="pv-reading" data-slot={slot} key={slot}>{inspection.verdict === "KO" ? defectTotal : 0}</span>
                  ))}
                </dd>
              </dl>
              <div className="pv-summary">
                <span className="pv-section-chip">{panel.summary}</span>
                <div className="pv-tabs">
                  {panel.tabs.map((tab, index) => <span className="pv-tab" data-current={index === 0 ? "" : undefined} key={tab}>{tab}</span>)}
                </div>
                {(["ok", "ko"] as const).map((key) => (
                  <div className="pv-counter" data-count={key} key={key}>
                    <span>{preview[key]}</span>
                    <span className="pv-roll rv-mono">
                      <span className="pv-roll-stack">
                        {Array.from({ length: key === "ok" ? 4 : 2 }, (_, value) => (
                          <span className="pv-roll-item" key={value}>{formatInteger(locale, value)}</span>
                        ))}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="pv-reset">
                <strong>{panel.lastReset}</strong>
                <dl>
                  <dt>{panel.from}</dt><dd>24/09 · 12:00</dd>
                  <dt>{panel.to}</dt><dd>24/09 · 12:19</dd>
                </dl>
                <span className="pv-reset-button rv-mono">RESET</span>
                <span className="pv-counter-reset">{preview.counterReset}</span>
              </div>
              <div className="pv-status">
                <div className="pv-semaphore"><RobotSemaphore faces={["KO", "OK"]} /></div>
                <div className="pv-breakdown">
                  <strong>{panel.batchDefects}</strong>
                  {batchDefects.map(({ kind, count }) => (
                    <div className="pv-defect" data-kind={kind} key={kind}>
                      <span>{preview.classes[kind]}</span>
                      <span className="rv-mono">{count}</span>
                      <span className="pv-defect-track"><span style={{ width: `${(count / defectTotal) * 100}%` }} /></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="pv-foot"><span>v1.4.0</span><BellIcon weight="fill" /></div>
        </div>
        <div className="pv-history">
          <div className="pv-history-title">{preview.history.title}</div>
          <div className="pv-history-cols">
            <span>{preview.history.id}</span><span>{preview.history.recipe}</span><span>{preview.history.result}</span>
          </div>
          <div className="pv-history-window">
            <div className="pv-history-list">
              {historyRows.map(({ id, verdict }) => (
                <div className="pv-history-row" key={id}>
                  <span className="rv-mono">{id}</span>
                  <span>{station.recipe}</span>
                  <span className="pv-camera-result" data-verdict={verdict}>{verdict === "KO" ? preview.ko : preview.ok}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
